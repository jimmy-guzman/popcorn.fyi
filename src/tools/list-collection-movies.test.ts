// @vitest-environment node
// The tool calls server-only functions, so under happy-dom the Start plugin swaps them for stubs that throw.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { listCollectionMovies } from "./list-collection-movies";

describe("list_collection_movies tool", () => {
  it("should list a collection's movies oldest first, with an unreleased one last", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/collection/230", () =>
        HttpResponse.json({
          id: 230,
          name: "The Godfather Collection",
          parts: [
            { id: 999, poster_path: null, release_date: "", title: "Untitled" },
            {
              id: 240,
              poster_path: "/part-two.jpg",
              release_date: "1974-12-20",
              title: "The Godfather Part II",
              vote_average: 8.57,
            },
            {
              id: 238,
              poster_path: "/godfather.jpg",
              release_date: "1972-03-14",
              title: "The Godfather",
              vote_average: 8.69,
            },
          ],
        }),
      ),
    );

    await expect(
      listCollectionMovies.execute?.({ id: 230 }),
    ).resolves.toStrictEqual([
      {
        id: 238,
        mediaType: "movie",
        name: "The Godfather",
        overview: undefined,
        posterPath: "/godfather.jpg",
        rating: 8.7,
        releaseDate: "1972-03-14",
      },
      {
        id: 240,
        mediaType: "movie",
        name: "The Godfather Part II",
        overview: undefined,
        posterPath: "/part-two.jpg",
        rating: 8.6,
        releaseDate: "1974-12-20",
      },
      {
        id: 999,
        mediaType: "movie",
        name: "Untitled",
        overview: undefined,
        posterPath: undefined,
        rating: undefined,
        releaseDate: undefined,
      },
    ]);
  });

  it("should fail with TMDB's reason when TMDB has no such collection", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/collection/*", () =>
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
      listCollectionMovies.execute?.({ id: 999_999_999 }),
    ).rejects.toThrow(
      "TMDB responded 404: The resource you requested could not be found.",
    );
  });
});
