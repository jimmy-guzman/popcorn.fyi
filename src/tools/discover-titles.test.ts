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
          total_results: 86,
        });
      }),
    );

    await expect(
      discoverTitles.execute?.({
        companyIds: [420, 7505],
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
    ).resolves.toStrictEqual({
      titles: [
        {
          id: 396_535,
          mediaType: "movie",
          name: "Train to Busan",
          overview: "A virus outbreak spreads on a train to Busan.",
          posterPath: "/busan.jpg",
          rating: 7.8,
          releaseDate: "2016-07-20",
        },
      ],
      total: 86,
    });

    expect(Object.fromEntries(await requested.promise)).toStrictEqual({
      "page": "1",
      "primary_release_date.gte": "2010-01-01",
      "primary_release_date.lte": "2019-12-31",
      "sort_by": "popularity.desc",
      "watch_region": "US",
      "with_companies": "420|7505",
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
          total_results: 412,
        });
      }),
    );

    await expect(
      discoverTitles.execute?.({ mediaType: "tv", releasedFrom: "2022-01-01" }),
    ).resolves.toStrictEqual({
      titles: [
        {
          id: 95_396,
          mediaType: "tv",
          name: "Severance",
          overview: "Mark leads a team whose memories are divided.",
          posterPath: "/severance.jpg",
          rating: 8.4,
          releaseDate: "2022-02-17",
        },
      ],
      total: 412,
    });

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

        return HttpResponse.json({ results: [], total_results: 0 });
      }),
    );

    await expect(
      discoverTitles.execute?.({
        genreIds: [],
        mediaType: "movie",
        serviceIds: [],
      }),
    ).resolves.toStrictEqual({ titles: [], total: 0 });

    expect(Object.fromEntries(await requested.promise)).toStrictEqual({
      page: "1",
      sort_by: "popularity.desc",
      watch_region: "US",
    });
  });

  it("should look for a service in the country it is given", async () => {
    const requested = Promise.withResolvers<URLSearchParams>();

    server.use(
      http.get("https://api.themoviedb.org/3/discover/tv", ({ request }) => {
        requested.resolve(new URL(request.url).searchParams);

        return HttpResponse.json({ results: [], total_results: 0 });
      }),
    );

    await expect(
      discoverTitles.execute?.({
        mediaType: "tv",
        serviceIds: [8],
        serviceRegion: "GB",
      }),
    ).resolves.toStrictEqual({ titles: [], total: 0 });

    expect(Object.fromEntries(await requested.promise)).toStrictEqual({
      page: "1",
      sort_by: "popularity.desc",
      watch_region: "GB",
      with_watch_providers: "8",
    });
  });

  it("should sort by rating among titles with at least 200 votes", async () => {
    const requested = Promise.withResolvers<URLSearchParams>();

    server.use(
      http.get("https://api.themoviedb.org/3/discover/movie", ({ request }) => {
        requested.resolve(new URL(request.url).searchParams);

        return HttpResponse.json({ results: [], total_results: 0 });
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

        return HttpResponse.json({ results: [], total_results: 0 });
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

        return HttpResponse.json({ results: [], total_results: 0 });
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

  it("should leave the latest date open when sorting by newest from a date still to come", async () => {
    vi.useFakeTimers({
      now: new Date("2026-12-08T12:00:00Z"),
      toFake: ["Date"],
    });
    onTestFinished(() => {
      vi.useRealTimers();
    });

    const requested = Promise.withResolvers<URLSearchParams>();

    server.use(
      http.get("https://api.themoviedb.org/3/discover/movie", ({ request }) => {
        requested.resolve(new URL(request.url).searchParams);

        return HttpResponse.json({ results: [], total_results: 0 });
      }),
    );

    await discoverTitles.execute?.({
      mediaType: "movie",
      releasedFrom: "2026-12-20",
      sortBy: "newest",
    });

    expect(Object.fromEntries(await requested.promise)).toStrictEqual({
      "page": "1",
      "primary_release_date.gte": "2026-12-20",
      "sort_by": "primary_release_date.desc",
      "watch_region": "US",
    });
  });

  it.each([
    "popularity.asc",
    "primary_release_date.desc",
    "revenue.desc",
    "vote_average.desc",
  ] as const)(
    "should list movies by %s with no limit the discover page lacks",
    async (sortBy) => {
      const requested = Promise.withResolvers<URLSearchParams>();

      server.use(
        http.get(
          "https://api.themoviedb.org/3/discover/movie",
          ({ request }) => {
            requested.resolve(new URL(request.url).searchParams);

            return HttpResponse.json({ results: [], total_results: 0 });
          },
        ),
      );

      await discoverTitles.execute?.({ mediaType: "movie", sortBy });

      expect(Object.fromEntries(await requested.promise)).toStrictEqual({
        page: "1",
        sort_by: sortBy,
        watch_region: "US",
      });
    },
  );

  it.each(["first_air_date.desc", "name.asc", "vote_average.desc"] as const)(
    "should list TV shows by %s with no limit the discover page lacks",
    async (sortBy) => {
      const requested = Promise.withResolvers<URLSearchParams>();

      server.use(
        http.get("https://api.themoviedb.org/3/discover/tv", ({ request }) => {
          requested.resolve(new URL(request.url).searchParams);

          return HttpResponse.json({ results: [], total_results: 0 });
        }),
      );

      await discoverTitles.execute?.({ mediaType: "tv", sortBy });

      expect(Object.fromEntries(await requested.promise)).toStrictEqual({
        page: "1",
        sort_by: sortBy,
        watch_region: "US",
      });
    },
  );

  it.each([
    { mediaType: "tv", sortBy: "revenue.desc" },
    { mediaType: "movie", sortBy: "name.asc" },
  ] as const)(
    "should refuse to list a $mediaType by $sortBy, which it does not have",
    async ({ mediaType, sortBy }) => {
      await expect(
        discoverTitles.execute?.({ mediaType, sortBy }),
      ).rejects.toThrow(sortBy);
    },
  );

  it.each([
    {
      listed: "all 20 titles of page 1",
      page: undefined,
      requested: "1",
      total: 20,
    },
    { listed: "all 20 titles of page 3", page: 3, requested: "3", total: 20 },
  ])(
    "should list $listed when given page $page",
    async ({ page, requested, total }) => {
      const pages: (string | null)[] = [];

      const results = Array.from({ length: 20 }, (_, index) => ({
        id: index + 1,
      }));

      server.use(
        http.get(
          "https://api.themoviedb.org/3/discover/:type",
          ({ request }) => {
            pages.push(new URL(request.url).searchParams.get("page"));

            return HttpResponse.json({ results, total_results: 60 });
          },
        ),
      );

      const movies = await discoverTitles.execute?.({
        mediaType: "movie",
        page,
      });

      const shows = await discoverTitles.execute?.({ mediaType: "tv", page });

      expect(pages).toStrictEqual([requested, requested]);
      expect(movies?.titles).toHaveLength(total);
      expect(shows?.titles).toHaveLength(total);
    },
  );

  it("should fail when TMDB does not say how many titles match", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/discover/movie", () =>
        HttpResponse.json({ results: [] }),
      ),
    );

    await expect(
      discoverTitles.execute?.({ mediaType: "movie" }),
    ).rejects.toThrow("TMDB sent a discover page without total_results");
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
