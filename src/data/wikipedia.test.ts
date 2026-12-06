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

  it("should return null for an item without an English Wikipedia article", async () => {
    server.use(
      http.get(
        "https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q190051/sitelinks/enwiki",
        () =>
          HttpResponse.json(
            {
              code: "resource-not-found",
              context: { resource_type: "sitelink" },
              message: "The requested resource does not exist",
            },
            { status: 404 },
          ),
      ),
    );

    await expect(getWikipediaUrl("Q190051")).resolves.toBeNull();
  });

  it("should throw with Wikidata's error as the cause when the lookup fails", async () => {
    server.use(
      http.get(
        "https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q190052/sitelinks/enwiki",
        () =>
          HttpResponse.json(
            { code: "unexpected-error", message: "Unexpected error" },
            { status: 500 },
          ),
      ),
    );

    await expect(getWikipediaUrl("Q190052")).rejects.toThrow(
      expect.objectContaining({
        cause: { code: "unexpected-error", message: "Unexpected error" },
        message: "Wikidata responded 500",
      }),
    );
  });
});
