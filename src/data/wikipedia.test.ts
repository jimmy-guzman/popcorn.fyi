// @vitest-environment node
// getWikipediaUrl is server-only, so under happy-dom the Start plugin swaps it for a stub that throws.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { getWikipediaUrl } from "./wikipedia";

describe(getWikipediaUrl, () => {
  it("should return the English Wikipedia article for a Wikidata item", async () => {
    server.use(
      http.get(
        "https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q190050/sitelinks/enwiki",
        () =>
          HttpResponse.json({
            badges: [],
            title: "Fight Club",
            url: "https://en.wikipedia.org/wiki/Fight_Club",
          }),
      ),
    );

    await expect(getWikipediaUrl("Q190050")).resolves.toBe(
      "https://en.wikipedia.org/wiki/Fight_Club",
    );
  });
});
