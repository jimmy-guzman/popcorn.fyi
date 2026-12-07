import { http, HttpResponse } from "msw";
import { countBy, identity } from "remeda";

import { wikipediaOptions } from "@/data/wikipedia";
import { server } from "@/testing/mocks/server";
import { waitFor } from "@/testing/utils";

import { getRouter } from "./router";

describe(getRouter, () => {
  beforeEach(() => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ result: { id: 1, name: "Title", title: "Title" } }),
      ),
    );
  });

  it("should feature the first trending title even when only the next title has a backdrop", async () => {
    const router = getRouter();
    const { queryClient } = router.options.context;
    queryClient.setQueryData(
      ["trending", "list"],
      [
        { id: 1, media_type: "person" },
        { id: 2, media_type: "movie" },
        { id: 3, media_type: "movie", backdrop_path: "/backdrop.jpg" },
      ],
    );
    await router.navigate({ to: "/" });
    expect(
      queryClient.getQueryState(["movie", "details", 2, "logo"])?.status,
    ).toBe("success");
    expect(
      queryClient.getQueryState(["movie", "details", 3, "logo"]),
    ).toBeUndefined();
  });

  it("should open movie credits without fetching watch offers", async () => {
    const router = getRouter();
    await router.navigate({ to: "/movies/$id/credits", params: { id: 550 } });
    expect(router.state.matches.at(-1)?.status).toBe("success");
    expect(
      router.options.context.queryClient.getQueryState([
        "movie",
        "details",
        550,
        "providers",
      ]),
    ).toBeUndefined();
  });

  it("should not prefetch third-party movie data when a movie page is preloaded", async () => {
    const router = getRouter();

    await router.preloadRoute({ to: "/movies/$id", params: { id: 550 } });

    const { queryClient } = router.options.context;

    expect(
      queryClient.getQueryState(["movie", "details", 550, "ratings"]),
    ).toBeUndefined();
    expect(
      queryClient.getQueryState(["movie", "details", 550, "external"]),
    ).toBeUndefined();
  });

  it("should prefetch third-party movie data when a movie page is visited", async () => {
    const router = getRouter();

    await router.navigate({ to: "/movies/$id", params: { id: 550 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(
        queryClient.getQueryState(["movie", "details", 550, "ratings"])?.status,
      ).toBe("success");
    });
    await waitFor(() => {
      expect(
        queryClient.getQueryState(["movie", "details", 550, "external"])
          ?.status,
      ).toBe("success");
    });
  });

  it("should prefetch third-party movie data when a preloaded movie page is visited", async () => {
    const router = getRouter();

    await router.preloadRoute({ to: "/movies/$id", params: { id: 550 } });
    await router.navigate({ to: "/movies/$id", params: { id: 550 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(
        queryClient.getQueryState(["movie", "details", 550, "ratings"])?.status,
      ).toBe("success");
    });
    await waitFor(() => {
      expect(
        queryClient.getQueryState(["movie", "details", 550, "external"])
          ?.status,
      ).toBe("success");
    });
  });

  it("should not prefetch third-party tv data when a tv show page is preloaded", async () => {
    const router = getRouter();

    await router.preloadRoute({ to: "/tv-shows/$id", params: { id: 1399 } });

    const { queryClient } = router.options.context;

    expect(
      queryClient.getQueryState(["tv", "details", 1399, "ratings"]),
    ).toBeUndefined();
    expect(
      queryClient.getQueryState(["tv", "details", 1399, "external"]),
    ).toBeUndefined();
  });

  it("should prefetch third-party tv data when a tv show page is visited", async () => {
    const router = getRouter();

    await router.navigate({ to: "/tv-shows/$id", params: { id: 1399 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(
        queryClient.getQueryState(["tv", "details", 1399, "ratings"])?.status,
      ).toBe("success");
    });
    await waitFor(() => {
      expect(
        queryClient.getQueryState(["tv", "details", 1399, "external"])?.status,
      ).toBe("success");
    });
  });

  it("should not prefetch third-party person data when a person page is preloaded", async () => {
    const router = getRouter();

    await router.preloadRoute({ to: "/people/$id", params: { id: 287 } });

    const { queryClient } = router.options.context;

    expect(
      queryClient.getQueryState(["person", "details", 287, "external"]),
    ).toBeUndefined();
  });

  it("should prefetch third-party person data when a person page is visited", async () => {
    const router = getRouter();

    await router.navigate({ to: "/people/$id", params: { id: 287 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(
        queryClient.getQueryState(["person", "details", 287, "external"])
          ?.status,
      ).toBe("success");
    });
  });

  it("should not retry a lookup for an id TMDB cannot find", async () => {
    const requests: string[] = [];

    server.use(
      http.get("*/_serverFn/*", ({ request }) => {
        requests.push(request.url);

        return HttpResponse.json({ isNotFound: true }, { status: 404 });
      }),
    );

    const router = getRouter();

    await router.navigate({ params: { id: 999_999_999 }, to: "/movies/$id" });

    // A title page makes several lookups, so the count is per lookup.
    const attempts = Object.values(countBy(requests, identity()));

    expect(attempts).not.toHaveLength(0);
    expect(attempts).toStrictEqual(attempts.map(() => 1));
  });

  it("should retry a lookup once when the server fails", async () => {
    const requests: string[] = [];

    server.use(
      http.get("*/_serverFn/*", ({ request }) => {
        requests.push(request.url);

        return HttpResponse.text("Internal error", { status: 500 });
      }),
    );

    const router = getRouter();

    await router.navigate({ params: { id: 550 }, to: "/movies/$id" });

    // A title page makes several lookups, so the count is per lookup. The navigation settles on the first failure, before the other lookups retry.
    await waitFor(() => {
      const attempts = Object.values(countBy(requests, identity()));

      expect(attempts).not.toHaveLength(0);
      expect(attempts).toStrictEqual(attempts.map(() => 2));
    });
  });

  it("should not retry a Wikipedia lookup when Wikidata fails", async () => {
    const requests: string[] = [];

    server.use(
      http.get("*/_serverFn/*", ({ request }) => {
        requests.push(request.url);

        return HttpResponse.text("Wikidata responded 429", { status: 500 });
      }),
    );

    const { queryClient } = getRouter().options.context;

    await expect(
      queryClient.query(wikipediaOptions("Q190050")),
    ).rejects.toThrow("Wikidata responded 429");
    expect(requests).toHaveLength(1);
  });

  it("should prefetch the Wikipedia article when a movie page is visited", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: { id: 550, title: "Fight Club", wikidata_id: "Q190050" },
        }),
      ),
    );
    const router = getRouter();

    await router.navigate({ to: "/movies/$id", params: { id: 550 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(queryClient.getQueryState(["wikipedia", "Q190050"])?.status).toBe(
        "success",
      );
    });
  });

  it("should prefetch the Wikipedia article when a tv show page is visited", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: { id: 1399, name: "Game of Thrones", wikidata_id: "Q23572" },
        }),
      ),
    );
    const router = getRouter();

    await router.navigate({ to: "/tv-shows/$id", params: { id: 1399 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(queryClient.getQueryState(["wikipedia", "Q23572"])?.status).toBe(
        "success",
      );
    });
  });

  it("should prefetch the Wikipedia article when a person page is visited", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: { id: 287, name: "Brad Pitt", wikidata_id: "Q35332" },
        }),
      ),
    );
    const router = getRouter();

    await router.navigate({ to: "/people/$id", params: { id: 287 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(queryClient.getQueryState(["wikipedia", "Q35332"])?.status).toBe(
        "success",
      );
    });
  });
});
