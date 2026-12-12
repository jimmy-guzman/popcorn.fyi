// @vitest-environment node
// The client reads a server-only token, so it runs in node like the server functions that use it.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import tmdbClient from "./client";
import { movieDetails } from "./gen/sdk.gen";

describe("TMDB client", () => {
  it("should throw an error with TMDB's 404 when TMDB cannot find the resource", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/movie/999999999", () =>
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
      movieDetails({
        client: tmdbClient,
        path: { movie_id: 999_999_999 },
        throwOnError: true,
      }),
    ).rejects.toMatchObject({
      message:
        "TMDB responded 404: The resource you requested could not be found.",
      name: "TmdbError",
      status: 404,
    });
  });

  it("should throw an error with TMDB's status and message for any other failed response", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/movie/550", () =>
        HttpResponse.json(
          {
            status_code: 11,
            status_message: "Internal error: Something went wrong.",
            success: false,
          },
          { status: 500 },
        ),
      ),
    );

    await expect(
      movieDetails({
        client: tmdbClient,
        path: { movie_id: 550 },
        throwOnError: true,
      }),
    ).rejects.toMatchObject({
      message: "TMDB responded 500: Internal error: Something went wrong.",
      name: "TmdbError",
      status: 500,
    });
  });
});
