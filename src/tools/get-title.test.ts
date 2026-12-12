// @vitest-environment node
// The tool calls server-only functions, so under happy-dom the Start plugin swaps them for stubs that throw.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { getTitle } from "./get-title";

describe("get_title tool", () => {
  it("should describe a movie with its directors, cast, and offers in the United States", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/movie/949", () =>
        HttpResponse.json({
          genres: [
            { id: 80, name: "Crime" },
            { id: 18, name: "Drama" },
          ],
          id: 949,
          overview: "Obsessive master thief Neil McCauley leads a crew.",
          poster_path: "/heat.jpg",
          release_date: "1995-12-15",
          runtime: 170,
          status: "Released",
          title: "Heat",
          vote_average: 7.927,
        }),
      ),
      http.get("https://api.themoviedb.org/3/movie/949/credits", () =>
        HttpResponse.json({
          cast: [
            { character: "Lt. Vincent Hanna", id: 1158, name: "Al Pacino" },
            { character: "", id: 380, name: "Robert De Niro" },
          ],
          crew: [
            { id: 638, job: "Director", name: "Michael Mann" },
            { id: 638, job: "Writer", name: "Michael Mann" },
            { id: 2997, job: "Editor", name: "Dov Hoenig" },
          ],
        }),
      ),
      http.get("https://api.themoviedb.org/3/movie/949/watch/providers", () =>
        HttpResponse.json({
          results: {
            FR: { flatrate: [{ provider_id: 381, provider_name: "Canal+" }] },
            US: {
              ads: [{ provider_id: 300, provider_name: "Pluto TV" }],
              buy: [{ provider_id: 2, provider_name: "Apple TV Store" }],
              flatrate: [{ provider_id: 8, provider_name: "Netflix" }],
              link: "https://www.themoviedb.org/movie/949/watch?locale=US",
              rent: [{ provider_id: 2, provider_name: "Apple TV Store" }],
            },
          },
        }),
      ),
    );

    await expect(
      getTitle.execute?.({ id: 949, mediaType: "movie" }),
    ).resolves.toStrictEqual({
      cast: [
        { character: "Lt. Vincent Hanna", id: 1158, name: "Al Pacino" },
        { character: undefined, id: 380, name: "Robert De Niro" },
      ],
      directors: ["Michael Mann"],
      genres: ["Crime", "Drama"],
      id: 949,
      mediaType: "movie",
      name: "Heat",
      overview: "Obsessive master thief Neil McCauley leads a crew.",
      posterPath: "/heat.jpg",
      rating: 7.9,
      runtimeMinutes: 170,
      status: "Released",
      whereToWatch: {
        buy: ["Apple TV Store"],
        free: [],
        freeWithAds: ["Pluto TV"],
        rent: ["Apple TV Store"],
        stream: ["Netflix"],
      },
      releaseDate: "1995-12-15",
    });
  });

  it("should describe a TV show with its creators and seasons", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/tv/95396", () =>
        HttpResponse.json({
          created_by: [{ id: 2_203_255, name: "Dan Erickson" }],
          first_air_date: "2022-02-17",
          genres: [{ id: 18, name: "Drama" }],
          id: 95_396,
          name: "Severance",
          number_of_episodes: 19,
          number_of_seasons: 2,
          overview: "Mark leads a team whose memories are divided.",
          poster_path: "/severance.jpg",
          status: "Returning Series",
          vote_average: 8.4,
        }),
      ),
      http.get("https://api.themoviedb.org/3/tv/95396/credits", () =>
        HttpResponse.json({
          cast: [{ character: "Mark Scout", id: 36_801, name: "Adam Scott" }],
          crew: [],
        }),
      ),
      http.get("https://api.themoviedb.org/3/tv/95396/watch/providers", () =>
        HttpResponse.json({
          results: {
            US: { flatrate: [{ provider_id: 350, provider_name: "Apple TV" }] },
          },
        }),
      ),
    );

    await expect(
      getTitle.execute?.({ id: 95_396, mediaType: "tv" }),
    ).resolves.toStrictEqual({
      cast: [{ character: "Mark Scout", id: 36_801, name: "Adam Scott" }],
      creators: ["Dan Erickson"],
      episodes: 19,
      genres: ["Drama"],
      id: 95_396,
      mediaType: "tv",
      name: "Severance",
      overview: "Mark leads a team whose memories are divided.",
      posterPath: "/severance.jpg",
      rating: 8.4,
      seasons: 2,
      status: "Returning Series",
      whereToWatch: {
        buy: [],
        free: [],
        freeWithAds: [],
        rent: [],
        stream: ["Apple TV"],
      },
      releaseDate: "2022-02-17",
    });
  });

  it("should leave out where to watch for a title with no offers in the United States", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/movie/550", () =>
        HttpResponse.json({ id: 550, title: "Fight Club" }),
      ),
      http.get("https://api.themoviedb.org/3/movie/550/credits", () =>
        HttpResponse.json({ cast: [], crew: [] }),
      ),
      http.get("https://api.themoviedb.org/3/movie/550/watch/providers", () =>
        HttpResponse.json({
          results: {
            FR: { flatrate: [{ provider_id: 381, provider_name: "Canal+" }] },
          },
        }),
      ),
    );

    await expect(
      getTitle.execute?.({ id: 550, mediaType: "movie" }),
    ).resolves.toHaveProperty("whereToWatch", undefined);
  });

  it("should leave out where to watch when the United States entry lists no services", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/movie/550", () =>
        HttpResponse.json({ id: 550, title: "Fight Club" }),
      ),
      http.get("https://api.themoviedb.org/3/movie/550/credits", () =>
        HttpResponse.json({ cast: [], crew: [] }),
      ),
      http.get("https://api.themoviedb.org/3/movie/550/watch/providers", () =>
        HttpResponse.json({
          results: {
            US: {
              flatrate: [],
              link: "https://www.themoviedb.org/movie/550/watch",
            },
          },
        }),
      ),
    );

    await expect(
      getTitle.execute?.({ id: 550, mediaType: "movie" }),
    ).resolves.toHaveProperty("whereToWatch", undefined);
  });

  it("should give the full overview and at most 10 cast members", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/movie/550", () =>
        HttpResponse.json({
          id: 550,
          overview: "a".repeat(300),
          title: "Fight Club",
        }),
      ),
      http.get("https://api.themoviedb.org/3/movie/550/credits", () =>
        HttpResponse.json({
          cast: Array.from({ length: 12 }, (_, index) => ({
            character: `Member ${index + 1}`,
            id: index + 1,
            name: `Actor ${index + 1}`,
          })),
          crew: [],
        }),
      ),
      http.get("https://api.themoviedb.org/3/movie/550/watch/providers", () =>
        HttpResponse.json({ results: {} }),
      ),
    );

    const title = await getTitle.execute?.({ id: 550, mediaType: "movie" });

    expect(title?.overview).toHaveLength(300);
    expect(title?.cast).toHaveLength(10);
  });

  it("should leave out a cast member's name TMDB sends as null", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/movie/550", () =>
        HttpResponse.json({ id: 550, title: "Fight Club" }),
      ),
      http.get("https://api.themoviedb.org/3/movie/550/credits", () =>
        HttpResponse.json({
          cast: [{ character: "The Narrator", id: 819, name: null }],
          crew: [],
        }),
      ),
      http.get("https://api.themoviedb.org/3/movie/550/watch/providers", () =>
        HttpResponse.json({ results: {} }),
      ),
    );

    const title = await getTitle.execute?.({ id: 550, mediaType: "movie" });

    expect(title?.cast).toStrictEqual([
      { character: "The Narrator", id: 819, name: undefined },
    ]);
  });

  it("should fail with TMDB's reason when TMDB has no such title", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/movie/*", () =>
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
      getTitle.execute?.({ id: 999_999_999, mediaType: "movie" }),
    ).rejects.toThrow(
      "TMDB responded 404: The resource you requested could not be found.",
    );
  });
});
