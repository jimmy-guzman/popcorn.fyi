// @vitest-environment node
// The tool calls a server-only function, so under happy-dom the Start plugin swaps that function for a stub that throws.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { findKeywords } from "./find-keywords";

describe("find_keywords tool", () => {
  it("should return the first 10 keywords TMDB matches", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/search/keyword", ({ request }) =>
        new URL(request.url).searchParams.get("query") === "heist"
          ? HttpResponse.json({
              results: [
                { id: 10_051, name: "heist" },
                { id: 191_845, name: "bank heist" },
                ...Array.from({ length: 10 }, (_, index) => ({
                  id: index + 1,
                  name: `heist ${index + 1}`,
                })),
              ],
            })
          : HttpResponse.json({ results: [] }),
      ),
    );

    const keywords = await findKeywords.execute?.({ text: "heist" });

    expect(keywords).toHaveLength(10);
    expect(keywords?.slice(0, 2)).toStrictEqual([
      { id: 10_051, name: "heist" },
      { id: 191_845, name: "bank heist" },
    ]);
  });

  it("should leave out a keyword name TMDB sends as null", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/search/keyword", () =>
        HttpResponse.json({ results: [{ id: 10_051, name: null }] }),
      ),
    );

    await expect(
      findKeywords.execute?.({ text: "heist" }),
    ).resolves.toStrictEqual([{ id: 10_051, name: undefined }]);
  });
});
