import { QueryClient } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";

import { personCreditsOptions } from "@/data/people/details.credits";
import { server } from "@/testing/mocks/server";

import {
  countDepartments,
  listFilmography,
  sortFilmography,
} from "./filmography";

describe(listFilmography, () => {
  it("should list crew credits when TMDB returns a null cast", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: {
            id: 42,
            cast: null,
            crew: [
              {
                id: 550,
                title: "Fight Club",
                department: "Directing",
                job: "Director",
                media_type: "movie",
              },
            ],
          },
        }),
      ),
    );
    const credits = await new QueryClient().query(personCreditsOptions(42));
    expect(listFilmography(credits)).toMatchObject([
      { title: "Fight Club", roles: ["Director"] },
    ]);
  });

  it("should list a title once with every role and department on it", () => {
    const [title, ...rest] = listFilmography({
      cast: [{ character: "Self", id: 155, media_type: "movie" }],
      crew: [
        {
          department: "Directing",
          id: 155,
          job: "Director",
          media_type: "movie",
        },
        {
          department: "Writing",
          id: 155,
          job: "Screenplay",
          media_type: "movie",
        },
        { department: "Writing", id: 155, job: "Story", media_type: "movie" },
      ],
      id: 1,
    });

    expect(rest).toStrictEqual([]);
    expect(title?.roles).toStrictEqual([
      "Self",
      "Director",
      "Screenplay",
      "Story",
    ]);
    expect(title?.departments).toStrictEqual([
      "Acting",
      "Directing",
      "Writing",
    ]);
  });

  it("should keep a movie and a TV show with the same id apart", () => {
    // TMDB sends `name` for a TV show, which its OpenAPI types leave out.
    const cast = [
      { id: 7, media_type: "movie", title: "Seven" },
      { id: 7, media_type: "tv", name: "Seven Days" },
    ];

    const titles = listFilmography({ cast, crew: [], id: 1 });

    expect(titles.map((title) => title.title)).toStrictEqual([
      "Seven",
      "Seven Days",
    ]);
  });
});

describe(countDepartments, () => {
  it("should put the known-for department first, then the largest", () => {
    const titles = listFilmography({
      cast: [
        { id: 1, media_type: "movie" },
        { id: 2, media_type: "movie" },
      ],
      crew: [
        { department: "Production", id: 3, media_type: "movie" },
        { department: "Production", id: 4, media_type: "movie" },
        { department: "Production", id: 5, media_type: "movie" },
        { department: "Directing", id: 6, media_type: "movie" },
      ],
      id: 1,
    });

    expect(countDepartments(titles, "Directing")).toStrictEqual([
      { count: 1, name: "Directing" },
      { count: 3, name: "Production" },
      { count: 2, name: "Acting" },
    ]);
  });
});

describe(sortFilmography, () => {
  // TMDB sends `name` and `first_air_date` for a TV show, which its OpenAPI types leave out.
  const cast = [
    {
      id: 1,
      media_type: "movie",
      release_date: "2010-07-15",
      title: "Inception",
    },
    { id: 2, media_type: "movie", release_date: "", title: "Untitled project" },
    { first_air_date: "2023-01-01", id: 3, media_type: "tv", name: "Beef" },
  ];

  const titles = listFilmography({ cast, crew: [], id: 1 });

  it("should order newest first, with undated titles on top", () => {
    expect(
      sortFilmography(titles, "newest").map((title) => title.id),
    ).toStrictEqual([2, 3, 1]);
  });

  it("should order oldest first, with undated titles at the end", () => {
    expect(
      sortFilmography(titles, "oldest").map((title) => title.id),
    ).toStrictEqual([1, 3, 2]);
  });

  it("should order by title", () => {
    expect(
      sortFilmography(titles, "title").map((title) => title.title),
    ).toStrictEqual(["Beef", "Inception", "Untitled project"]);
  });
});
