// @vitest-environment node
// getRatings is server-only, so under happy-dom the Start plugin swaps it for a stub that throws.

import { getCache } from "@vercel/functions";
import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { getRatings } from "./ratings";

// Off Vercel the cache is an in-memory singleton shared by every test, so each test looks up its own id.
describe(getRatings, () => {
  it("should return scores in display order without empty or unknown sources", async () => {
    server.use(
      http.get("https://api.mdblist.com/tmdb/movie/550/", () =>
        HttpResponse.json({
          ratings: [
            { source: "metacritic", value: 67 },
            { source: "trakt", value: 85 },
            { source: "imdb", value: 8.8 },
            { source: "tomatoes", value: null },
            { source: "popcorn", value: 96 },
          ],
        }),
      ),
    );

    await expect(
      getRatings({ id: 550, mediaType: "movie" }),
    ).resolves.toStrictEqual([
      { source: "imdb", value: 8.8 },
      { source: "popcorn", value: 96 },
      { source: "metacritic", value: 67 },
    ]);
  });

  it("should return no scores for a title MDBList has not indexed", async () => {
    server.use(
      http.get("https://api.mdblist.com/tmdb/movie/551/", () =>
        HttpResponse.json({ error: "Not found" }, { status: 404 }),
      ),
    );

    await expect(
      getRatings({ id: 551, mediaType: "movie" }),
    ).resolves.toStrictEqual([]);
  });

  it("should throw with MDBList's error as the cause when rate limited", async () => {
    server.use(
      http.get("https://api.mdblist.com/tmdb/movie/552/", () =>
        HttpResponse.json(
          { error: "Daily API limit exceeded!" },
          { headers: { "Retry-After": "60" }, status: 429 },
        ),
      ),
    );
    onTestFinished(async () => {
      await getCache({ namespace: "mdblist" }).delete("cooldown:daily");
    });

    await expect(getRatings({ id: 552, mediaType: "movie" })).rejects.toThrow(
      expect.objectContaining({
        cause: { error: "Daily API limit exceeded!" },
        message: "MDBList responded 429",
      }),
    );
  });

  it("should not look up another title until MDBList's Retry-After passes", async () => {
    const requested = vi.fn<() => void>();

    server.use(
      http.get("https://api.mdblist.com/tmdb/movie/556/", () =>
        HttpResponse.json(
          { error: "Daily API limit exceeded!" },
          { headers: { "Retry-After": "60" }, status: 429 },
        ),
      ),
      http.get("https://api.mdblist.com/tmdb/movie/557/", () => {
        requested();

        return HttpResponse.json({ ratings: [{ source: "imdb", value: 7.7 }] });
      }),
    );
    onTestFinished(async () => {
      await getCache({ namespace: "mdblist" }).delete("cooldown:daily");
    });

    await expect(getRatings({ id: 556, mediaType: "movie" })).rejects.toThrow(
      "MDBList responded 429",
    );
    await expect(getRatings({ id: 557, mediaType: "movie" })).rejects.toThrow(
      "MDBList is rate limited",
    );
    expect(requested).not.toHaveBeenCalled();
  });

  it("should keep waiting for the daily limit when a 5-minute 429 lands after it", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const requested = vi.fn<() => void>();
    const secondArrived = Promise.withResolvers<undefined>();
    const dailyWritten = Promise.withResolvers<undefined>();

    server.use(
      http.get("https://api.mdblist.com/tmdb/movie/560/", async () => {
        await secondArrived.promise;

        return HttpResponse.json(
          { error: "Daily API limit exceeded!" },
          { headers: { "Retry-After": "3600" }, status: 429 },
        );
      }),
      http.get("https://api.mdblist.com/tmdb/movie/561/", async () => {
        secondArrived.resolve(undefined);
        await dailyWritten.promise;

        return HttpResponse.json(
          { error: "API rate limit exceeded!" },
          { headers: { "Retry-After": "60" }, status: 429 },
        );
      }),
      http.get("https://api.mdblist.com/tmdb/movie/562/", () => {
        requested();

        return HttpResponse.json({ ratings: [{ source: "imdb", value: 6.6 }] });
      }),
    );
    onTestFinished(async () => {
      vi.useRealTimers();
      await getCache({ namespace: "mdblist" }).delete("cooldown:daily");
      await getCache({ namespace: "mdblist" }).delete("cooldown:window");
    });

    await Promise.allSettled([
      getRatings({ id: 560, mediaType: "movie" }).finally(() => {
        dailyWritten.resolve(undefined);
      }),
      getRatings({ id: 561, mediaType: "movie" }),
    ]);
    vi.setSystemTime(Date.now() + 61_000);

    await expect(getRatings({ id: 562, mediaType: "movie" })).rejects.toThrow(
      "MDBList is rate limited",
    );
    expect(requested).not.toHaveBeenCalled();
  });

  it("should wait out Retry-After when a 429 names neither MDBList limit", async () => {
    const requested = vi.fn<() => void>();

    server.use(
      http.get("https://api.mdblist.com/tmdb/movie/570/", () =>
        HttpResponse.json(
          { error: "Too many requests" },
          { headers: { "Retry-After": "60" }, status: 429 },
        ),
      ),
      http.get("https://api.mdblist.com/tmdb/movie/571/", () => {
        requested();

        return HttpResponse.json({ ratings: [{ source: "imdb", value: 5.5 }] });
      }),
    );
    onTestFinished(async () => {
      await getCache({ namespace: "mdblist" }).delete("cooldown:other");
    });

    await expect(getRatings({ id: 570, mediaType: "movie" })).rejects.toThrow(
      expect.objectContaining({
        cause: { error: "Too many requests" },
        message: "MDBList responded 429",
      }),
    );
    await expect(getRatings({ id: 571, mediaType: "movie" })).rejects.toThrow(
      "MDBList is rate limited",
    );
    expect(requested).not.toHaveBeenCalled();
  });

  it("should look a title up once while its scores are cached", async () => {
    const requested = vi.fn<() => void>();

    server.use(
      http.get("https://api.mdblist.com/tmdb/movie/553/", () => {
        requested();

        return HttpResponse.json({ ratings: [{ source: "imdb", value: 7.1 }] });
      }),
    );

    await getRatings({ id: 553, mediaType: "movie" });
    await getRatings({ id: 553, mediaType: "movie" });

    expect(requested).toHaveBeenCalledOnce();
  });

  it("should keep a movie's and a show's scores apart when they share an id", async () => {
    server.use(
      http.get("https://api.mdblist.com/tmdb/movie/554/", () =>
        HttpResponse.json({ ratings: [{ source: "imdb", value: 6.2 }] }),
      ),
      http.get("https://api.mdblist.com/tmdb/show/554/", () =>
        HttpResponse.json({ ratings: [{ source: "imdb", value: 9.4 }] }),
      ),
    );

    await getRatings({ id: 554, mediaType: "movie" });

    await expect(
      getRatings({ id: 554, mediaType: "show" }),
    ).resolves.toStrictEqual([{ source: "imdb", value: 9.4 }]);
  });

  it("should look a title up again when its cached scores are in an older shape", async () => {
    await getCache({ namespace: "mdblist" }).set("movie:555", [
      { source: "letterboxd", value: 4.1 },
    ]);

    server.use(
      http.get("https://api.mdblist.com/tmdb/movie/555/", () =>
        HttpResponse.json({ ratings: [{ source: "imdb", value: 8.3 }] }),
      ),
    );

    await expect(
      getRatings({ id: 555, mediaType: "movie" }),
    ).resolves.toStrictEqual([{ source: "imdb", value: 8.3 }]);
  });
});
