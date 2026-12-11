// @vitest-environment node
// The tool calls a server-only function, so under happy-dom the Start plugin swaps that function for a stub that throws.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { findPeople } from "./find-people";

describe("find_people tool", () => {
  it("should return the best 5 matches with what each is known for", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/search/person", ({ request }) =>
        new URL(request.url).searchParams.get("query") === "greta lee"
          ? HttpResponse.json({
              results: [
                {
                  id: 1_260_481,
                  known_for: [
                    { media_type: "movie", title: "Past Lives" },
                    { media_type: "tv", name: "Russian Doll" },
                  ],
                  known_for_department: "Acting",
                  name: "Greta Lee",
                },
                ...Array.from({ length: 5 }, (_, index) => ({
                  id: index + 1,
                  known_for: [],
                  known_for_department: null,
                  name: `Greta Lee ${index + 1}`,
                })),
              ],
            })
          : HttpResponse.json({ results: [] }),
      ),
    );

    const people = await findPeople.execute?.({ name: "greta lee" });

    expect(people).toHaveLength(5);
    expect(people?.slice(0, 2)).toStrictEqual([
      {
        department: "Acting",
        id: 1_260_481,
        knownFor: ["Past Lives", "Russian Doll"],
        name: "Greta Lee",
      },
      { department: undefined, id: 1, knownFor: [], name: "Greta Lee 1" },
    ]);
  });

  it("should leave out a name TMDB sends as null", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/search/person", () =>
        HttpResponse.json({
          results: [
            {
              id: 1_260_481,
              known_for: [],
              known_for_department: "Acting",
              name: null,
            },
          ],
        }),
      ),
    );

    await expect(
      findPeople.execute?.({ name: "greta lee" }),
    ).resolves.toStrictEqual([
      { department: "Acting", id: 1_260_481, knownFor: [], name: undefined },
    ]);
  });
});
