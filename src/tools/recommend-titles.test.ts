// @vitest-environment node
// The tool calls a server-only function, so under happy-dom the Start plugin swaps that function for a stub that throws.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { recommendTitles } from "./recommend-titles";

describe("recommend_titles tool", () => {
  it("should return the movies TMDB recommends for a movie", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/movie/949/recommendations", () =>
        HttpResponse.json({
          results: [
            {
              id: 111,
              overview: "A Cuban refugee builds a drug empire in Miami.",
              poster_path: "/scarface.jpg",
              release_date: "1983-12-09",
              title: "Scarface",
              vote_average: 8.2,
            },
          ],
        }),
      ),
    );

    await expect(
      recommendTitles.execute?.({ id: 949, mediaType: "movie" }),
    ).resolves.toStrictEqual([
      {
        id: 111,
        mediaType: "movie",
        name: "Scarface",
        overview: "A Cuban refugee builds a drug empire in Miami.",
        posterPath: "/scarface.jpg",
        rating: 8.2,
        releaseDate: "1983-12-09",
      },
    ]);
  });

  it("should return the TV shows TMDB recommends for a TV show", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/tv/95396/recommendations", () =>
        HttpResponse.json({
          results: [
            {
              first_air_date: "2019-04-05",
              id: 86_831,
              name: "Love, Death & Robots",
              overview: "Terrifying creatures and wicked surprises.",
              poster_path: "/ldr.jpg",
              vote_average: 8.1,
            },
          ],
        }),
      ),
    );

    await expect(
      recommendTitles.execute?.({ id: 95_396, mediaType: "tv" }),
    ).resolves.toStrictEqual([
      {
        id: 86_831,
        mediaType: "tv",
        name: "Love, Death & Robots",
        overview: "Terrifying creatures and wicked surprises.",
        posterPath: "/ldr.jpg",
        rating: 8.1,
        releaseDate: "2019-04-05",
      },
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
      recommendTitles.execute?.({ id: 999_999_999, mediaType: "movie" }),
    ).rejects.toThrow(
      "TMDB responded 404: The resource you requested could not be found.",
    );
  });
});
