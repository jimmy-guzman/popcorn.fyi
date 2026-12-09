// @vitest-environment node
// The tool calls server-only functions, so under happy-dom the Start plugin swaps them for stubs that throw.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { describeGenres, discoverTitles } from "./discover-titles";

describe("discover_titles tool", () => {
  it("should ask TMDB for movies that match every filter", async () => {
    const requested = Promise.withResolvers<URLSearchParams>();

    server.use(
      http.get("https://api.themoviedb.org/3/discover/movie", ({ request }) => {
        requested.resolve(new URL(request.url).searchParams);

        return HttpResponse.json({
          results: [
            {
              id: 396_535,
              overview: "A virus outbreak spreads on a train to Busan.",
              poster_path: "/busan.jpg",
              release_date: "2016-07-20",
              title: "Train to Busan",
              vote_average: 7.75,
            },
          ],
        });
      }),
    );

    await expect(
      discoverTitles.execute?.({
        genreIds: [53, 27],
        keywordIds: [12_377, 186_565],
        maxRuntime: 120,
        mediaType: "movie",
        minRuntime: 90,
        originalLanguage: "ko",
        personIds: [150_903, 1_024_395],
        releasedFrom: "2010-01-01",
        releasedTo: "2019-12-31",
        serviceIds: [8, 337],
      }),
    ).resolves.toStrictEqual([
      {
        id: 396_535,
        mediaType: "movie",
        name: "Train to Busan",
        overview: "A virus outbreak spreads on a train to Busan.",
        posterPath: "/busan.jpg",
        rating: 7.8,
        year: 2016,
      },
    ]);

    expect(Object.fromEntries(await requested.promise)).toStrictEqual({
      "page": "1",
      "primary_release_date.gte": "2010-01-01",
      "primary_release_date.lte": "2019-12-31",
      "sort_by": "popularity.desc",
      "watch_region": "US",
      "with_genres": "53,27",
      "with_keywords": "12377|186565",
      "with_original_language": "ko",
      "with_people": "150903,1024395",
      "with_runtime.gte": "90",
      "with_runtime.lte": "120",
      "with_watch_providers": "8|337",
    });
  });

  it("should ask TMDB for TV shows by first air date", async () => {
    const requested = Promise.withResolvers<URLSearchParams>();

    server.use(
      http.get("https://api.themoviedb.org/3/discover/tv", ({ request }) => {
        requested.resolve(new URL(request.url).searchParams);

        return HttpResponse.json({
          results: [
            {
              first_air_date: "2022-02-17",
              id: 95_396,
              name: "Severance",
              overview: "Mark leads a team whose memories are divided.",
              poster_path: "/severance.jpg",
              vote_average: 8.4,
            },
          ],
        });
      }),
    );

    await expect(
      discoverTitles.execute?.({ mediaType: "tv", releasedFrom: "2022-01-01" }),
    ).resolves.toStrictEqual([
      {
        id: 95_396,
        mediaType: "tv",
        name: "Severance",
        overview: "Mark leads a team whose memories are divided.",
        posterPath: "/severance.jpg",
        rating: 8.4,
        year: 2022,
      },
    ]);

    expect(Object.fromEntries(await requested.promise)).toStrictEqual({
      "first_air_date.gte": "2022-01-01",
      "page": "1",
      "sort_by": "popularity.desc",
      "watch_region": "US",
    });
  });

  it("should send no filter for an empty list of ids", async () => {
    const requested = Promise.withResolvers<URLSearchParams>();

    server.use(
      http.get("https://api.themoviedb.org/3/discover/movie", ({ request }) => {
        requested.resolve(new URL(request.url).searchParams);

        return HttpResponse.json({ results: [] });
      }),
    );

    await expect(
      discoverTitles.execute?.({
        genreIds: [],
        mediaType: "movie",
        serviceIds: [],
      }),
    ).resolves.toStrictEqual([]);

    expect(Object.fromEntries(await requested.promise)).toStrictEqual({
      page: "1",
      sort_by: "popularity.desc",
      watch_region: "US",
    });
  });

  it("should sort by rating among titles with at least 200 votes", async () => {
    const requested = Promise.withResolvers<URLSearchParams>();

    server.use(
      http.get("https://api.themoviedb.org/3/discover/movie", ({ request }) => {
        requested.resolve(new URL(request.url).searchParams);

        return HttpResponse.json({ results: [] });
      }),
    );

    await discoverTitles.execute?.({ mediaType: "movie", sortBy: "rating" });

    expect(Object.fromEntries(await requested.promise)).toStrictEqual({
      "page": "1",
      "sort_by": "vote_average.desc",
      "vote_count.gte": "200",
      "watch_region": "US",
    });
  });

  it("should sort by newest among titles released by today", async () => {
    vi.useFakeTimers({
      now: new Date("2026-12-08T12:00:00Z"),
      toFake: ["Date"],
    });
    onTestFinished(() => {
      vi.useRealTimers();
    });

    const requested = Promise.withResolvers<URLSearchParams>();

    server.use(
      http.get("https://api.themoviedb.org/3/discover/tv", ({ request }) => {
        requested.resolve(new URL(request.url).searchParams);

        return HttpResponse.json({ results: [] });
      }),
    );

    await discoverTitles.execute?.({ mediaType: "tv", sortBy: "newest" });

    expect(Object.fromEntries(await requested.promise)).toStrictEqual({
      "first_air_date.lte": "2026-12-08",
      "page": "1",
      "sort_by": "first_air_date.desc",
      "watch_region": "US",
    });
  });

  it("should keep the latest date it is given when sorting by newest", async () => {
    const requested = Promise.withResolvers<URLSearchParams>();

    server.use(
      http.get("https://api.themoviedb.org/3/discover/movie", ({ request }) => {
        requested.resolve(new URL(request.url).searchParams);

        return HttpResponse.json({ results: [] });
      }),
    );

    await discoverTitles.execute?.({
      mediaType: "movie",
      releasedTo: "1999-12-31",
      sortBy: "newest",
    });

    expect(Object.fromEntries(await requested.promise)).toStrictEqual({
      "page": "1",
      "primary_release_date.lte": "1999-12-31",
      "sort_by": "primary_release_date.desc",
      "watch_region": "US",
    });
  });

  it("should refuse to filter TV shows by person", async () => {
    await expect(
      discoverTitles.execute?.({ mediaType: "tv", personIds: [1_260_481] }),
    ).rejects.toThrow(
      "TMDB cannot filter TV shows by person. Use list_person_credits for a person's TV shows.",
    );
  });
});

describe(describeGenres, () => {
  it("should list the movie and TV genre ids", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/genre/movie/list", () =>
        HttpResponse.json({
          genres: [
            { id: 28, name: "Action" },
            { id: 35, name: "Comedy" },
          ],
        }),
      ),
      http.get("https://api.themoviedb.org/3/genre/tv/list", () =>
        HttpResponse.json({
          genres: [{ id: 10_765, name: "Sci-Fi & Fantasy" }],
        }),
      ),
    );

    await expect(describeGenres()).resolves.toBe(
      "Movie genre ids: 28 Action, 35 Comedy\nTV genre ids: 10765 Sci-Fi & Fantasy",
    );
  });
});
