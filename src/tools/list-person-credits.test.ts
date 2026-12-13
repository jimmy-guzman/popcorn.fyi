// @vitest-environment node
// The tool calls a server-only function, so under happy-dom the Start plugin swaps that function for a stub that throws.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { listPersonCredits } from "./list-person-credits";

describe("list_person_credits tool", () => {
  it("should list each title once, best known first, with every role", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/person/138/combined_credits", () =>
        HttpResponse.json({
          cast: [
            {
              character: "Mr. Brown",
              id: 500,
              media_type: "movie",
              release_date: "1992-09-02",
              title: "Reservoir Dogs",
              vote_average: 8.1,
              vote_count: 14_000,
            },
            {
              character: "Jimmie Dimmick",
              id: 680,
              media_type: "movie",
              overview: "A burger-loving hit man and his partner.",
              poster_path: "/pulp.jpg",
              release_date: "1994-09-10",
              title: "Pulp Fiction",
              vote_average: 8.5,
              vote_count: 28_000,
            },
          ],
          crew: [
            {
              id: 680,
              job: "Director",
              media_type: "movie",
              release_date: "1994-09-10",
              title: "Pulp Fiction",
              vote_average: 8.5,
              vote_count: 28_000,
            },
          ],
        }),
      ),
    );

    await expect(
      listPersonCredits.execute?.({ personId: 138 }),
    ).resolves.toStrictEqual({
      titles: [
        {
          id: 680,
          mediaType: "movie",
          name: "Pulp Fiction",
          overview: "A burger-loving hit man and his partner.",
          posterPath: "/pulp.jpg",
          rating: 8.5,
          roles: ["Jimmie Dimmick", "Director"],
          releaseDate: "1994-09-10",
        },
        {
          id: 500,
          mediaType: "movie",
          name: "Reservoir Dogs",
          overview: undefined,
          posterPath: undefined,
          rating: 8.1,
          roles: ["Mr. Brown"],
          releaseDate: "1992-09-02",
        },
      ],
      total: 2,
    });
  });

  it("should list only TV shows when asked for them", async () => {
    server.use(
      http.get(
        "https://api.themoviedb.org/3/person/1260481/combined_credits",
        () =>
          HttpResponse.json({
            cast: [
              {
                character: "Nora",
                id: 666_277,
                media_type: "movie",
                release_date: "2023-06-02",
                title: "Past Lives",
                vote_count: 2000,
              },
              {
                character: "Maxine",
                first_air_date: "2019-02-01",
                id: 85_552,
                media_type: "tv",
                name: "Russian Doll",
                vote_count: 900,
              },
            ],
            crew: [],
          }),
      ),
    );

    await expect(
      listPersonCredits.execute?.({ mediaType: "tv", personId: 1_260_481 }),
    ).resolves.toStrictEqual({
      titles: [
        {
          id: 85_552,
          mediaType: "tv",
          name: "Russian Doll",
          overview: undefined,
          posterPath: undefined,
          rating: undefined,
          roles: ["Maxine"],
          releaseDate: "2019-02-01",
        },
      ],
      total: 1,
    });
  });

  it("should list undated titles, then the newest, first when asked for the newest, from every credit", async () => {
    server.use(
      http.get(
        "https://api.themoviedb.org/3/person/1373737/combined_credits",
        () =>
          HttpResponse.json({
            cast: [
              ...Array.from({ length: 20 }, (_, index) => ({
                character: "Lead",
                id: index + 1,
                media_type: "movie",
                release_date: `${2000 + index}-01-01`,
                title: `Movie ${index + 1}`,
                vote_count: 10_000,
              })),
              {
                character: "Dani",
                id: 530_385,
                media_type: "movie",
                release_date: "2019-07-03",
                title: "Midsommar",
                vote_count: 9000,
              },
              {
                character: "Yelena Belova",
                id: 1_003_596,
                media_type: "movie",
                release_date: "2026-12-15",
                title: "Avengers: Doomsday",
                vote_count: 23,
              },
              {
                character: "Yelena Belova",
                id: 986_056,
                media_type: "movie",
                release_date: "2025-04-30",
                title: "Thunderbolts*",
                vote_count: 3000,
              },
            ],
            crew: [
              {
                id: 1_234_567,
                job: "Producer",
                media_type: "movie",
                title: "The Maid",
                vote_count: 0,
              },
            ],
          }),
      ),
    );

    const credits = await listPersonCredits.execute?.({
      personId: 1_373_737,
      sortBy: "newest",
    });

    expect(
      credits?.titles.slice(0, 4).map((title) => title.name),
    ).toStrictEqual([
      "The Maid",
      "Avengers: Doomsday",
      "Thunderbolts*",
      "Midsommar",
    ]);
    expect(credits?.total).toBe(24);
  });

  it.each([
    {
      expected: [
        expect.objectContaining({ name: "Good Will Hunting" }),
        expect.objectContaining({ name: "The Martian" }),
        expect.objectContaining({ name: "Elysium" }),
      ],
      sortBy: "best_rated",
    },
    {
      expected: [
        expect.objectContaining({ name: "Elysium" }),
        expect.objectContaining({ name: "The Martian" }),
        expect.objectContaining({ name: "Good Will Hunting" }),
      ],
      sortBy: "worst_rated",
    },
  ] as const)(
    "should list titles with at least 200 votes by rating when asked for the $sortBy",
    async ({ expected, sortBy }) => {
      server.use(
        http.get(
          "https://api.themoviedb.org/3/person/1892/combined_credits",
          () =>
            HttpResponse.json({
              cast: [
                {
                  character: "Max",
                  id: 68_724,
                  media_type: "movie",
                  title: "Elysium",
                  vote_average: 6.5,
                  vote_count: 200,
                },
                {
                  character: "Will Hunting",
                  id: 489,
                  media_type: "movie",
                  title: "Good Will Hunting",
                  vote_average: 8.2,
                  vote_count: 12_000,
                },
                {
                  character: "Mark Watney",
                  id: 286_217,
                  media_type: "movie",
                  title: "The Martian",
                  vote_average: 7.7,
                  vote_count: 20_000,
                },
                {
                  character: "Himself",
                  id: 1_111_111,
                  media_type: "movie",
                  title: "A Documentary Few Have Seen",
                  vote_average: 9.5,
                  vote_count: 199,
                },
              ],
              crew: [],
            }),
        ),
      );

      await expect(
        listPersonCredits.execute?.({ personId: 1892, sortBy }),
      ).resolves.toStrictEqual({
        titles: expected,
        total: 3,
      });
    },
  );

  it.each([
    { others: 8.11, sortBy: "best_rated", target: 8.14 },
    { others: 8.14, sortBy: "worst_rated", target: 8.06 },
  ] as const)(
    "should put the title with the exact $sortBy first when ratings round to the same tenth",
    async ({ others, sortBy, target }) => {
      server.use(
        http.get("https://api.themoviedb.org/3/person/7/combined_credits", () =>
          HttpResponse.json({
            cast: [
              ...Array.from({ length: 20 }, (_, index) => ({
                character: "Lead",
                id: index + 1,
                media_type: "movie",
                title: `Movie ${index + 1}`,
                vote_average: others,
                vote_count: 200,
              })),
              {
                character: "Lead",
                id: 99,
                media_type: "movie",
                title: "The Outlier",
                vote_average: target,
                vote_count: 200,
              },
            ],
            crew: [],
          }),
        ),
      );

      const credits = await listPersonCredits.execute?.({
        personId: 7,
        sortBy,
      });

      expect(credits?.titles[0]?.name).toBe("The Outlier");
    },
  );

  it("should list at most 20 titles, with how many there are in all", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/person/31/combined_credits", () =>
        HttpResponse.json({
          cast: Array.from({ length: 25 }, (_, index) => ({
            character: "Himself",
            id: index + 1,
            media_type: "movie",
            title: `Movie ${index + 1}`,
          })),
          crew: [],
        }),
      ),
    );

    const credits = await listPersonCredits.execute?.({ personId: 31 });

    expect(credits?.titles).toHaveLength(20);
    expect(credits?.total).toBe(25);
  });

  it("should fail with TMDB's reason when TMDB has no such person", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/person/*", () =>
        HttpResponse.json(
          {
            status_code: 34,
            status_message: "The resource you requested could not be found.",
            success: false,
          },
          { status: 404 },
        ),
      ),
    );

    await expect(
      listPersonCredits.execute?.({ personId: 999_999_999 }),
    ).rejects.toThrow(
      "TMDB responded 404: The resource you requested could not be found.",
    );
  });
});
