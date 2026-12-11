// @vitest-environment node
// The tool calls a server-only function, so under happy-dom the Start plugin swaps that function for a stub that throws.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { findTitles } from "./find-titles";

describe("find_titles tool", () => {
  it("should return matching movies and TV shows without people", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/search/multi", ({ request }) =>
        new URL(request.url).searchParams.get("query") === "heat"
          ? HttpResponse.json({
              results: [
                {
                  id: 949,
                  media_type: "movie",
                  overview:
                    "Obsessive master thief Neil McCauley leads a crew.",
                  poster_path: "/heat.jpg",
                  release_date: "1995-12-15",
                  title: "Heat",
                  vote_average: 7.927,
                },
                { id: 500, media_type: "person", name: "Tom Cruise" },
                {
                  first_air_date: "1985-01-31",
                  id: 4605,
                  media_type: "tv",
                  name: "Night Heat",
                  overview: "",
                  poster_path: null,
                  vote_average: 0,
                },
              ],
            })
          : HttpResponse.json({ results: [] }),
      ),
    );

    await expect(
      findTitles.execute?.({ query: "heat" }),
    ).resolves.toStrictEqual([
      {
        id: 949,
        mediaType: "movie",
        name: "Heat",
        overview: "Obsessive master thief Neil McCauley leads a crew.",
        posterPath: "/heat.jpg",
        rating: 7.9,
        releaseDate: "1995-12-15",
      },
      {
        id: 4605,
        mediaType: "tv",
        name: "Night Heat",
        overview: undefined,
        posterPath: undefined,
        rating: undefined,
        releaseDate: "1985-01-31",
      },
    ]);
  });

  it("should return at most 10 titles with overviews cut to 240 characters", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/search/multi", () =>
        HttpResponse.json({
          results: Array.from({ length: 12 }, (_, index) => ({
            id: index + 1,
            media_type: "movie",
            overview: "a".repeat(300),
            title: `Heat ${index + 1}`,
          })),
        }),
      ),
    );

    const titles = await findTitles.execute?.({ query: "heat" });

    expect(titles).toHaveLength(10);
    expect(titles?.at(0)).toHaveProperty("overview", "a".repeat(240));
  });

  it("should leave out a title TMDB sends as null", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/search/multi", () =>
        HttpResponse.json({
          results: [{ id: 949, media_type: "movie", title: null }],
        }),
      ),
    );

    await expect(
      findTitles.execute?.({ query: "heat" }),
    ).resolves.toStrictEqual([
      {
        id: 949,
        mediaType: "movie",
        name: undefined,
        overview: undefined,
        posterPath: undefined,
        rating: undefined,
        releaseDate: undefined,
      },
    ]);
  });
});
