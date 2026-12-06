// @vitest-environment node
// getWikipediaUrl is server-only, so under happy-dom the Start plugin swaps it for a stub that throws.

import { getCache } from "@vercel/functions";
import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { getWikipediaUrl } from "./wikipedia";

describe(getWikipediaUrl, () => {
  it("should return the English Wikipedia article for a Wikidata item", async () => {
    server.use(
      http.get(
        "https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q190050/sitelinks",
        () =>
          HttpResponse.json({
            enwiki: {
              badges: [],
              title: "Fight Club",
              url: "https://en.wikipedia.org/wiki/Fight_Club",
            },
            plwiki: {
              badges: [],
              title: "Podziemny krąg (film)",
              url: "https://pl.wikipedia.org/wiki/Podziemny_kr%C4%85g_(film)",
            },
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
        "https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q190051/sitelinks",
        () =>
          HttpResponse.json({
            plwiki: {
              badges: [],
              title: "Podziemny krąg (film)",
              url: "https://pl.wikipedia.org/wiki/Podziemny_kr%C4%85g_(film)",
            },
          }),
      ),
    );

    await expect(getWikipediaUrl("Q190051")).resolves.toBeNull();
  });

  it("should return null for an item Wikidata does not have", async () => {
    server.use(
      http.get(
        "https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q190053/sitelinks",
        () =>
          HttpResponse.json(
            {
              code: "resource-not-found",
              context: { resource_type: "item" },
              message: "The requested resource does not exist",
            },
            { status: 404 },
          ),
      ),
    );

    await expect(getWikipediaUrl("Q190053")).resolves.toBeNull();
  });

  it("should ask Wikidata once when an item is looked up twice", async () => {
    let requests = 0;

    server.use(
      http.get(
        "https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q190054/sitelinks",
        () => {
          requests += 1;

          return HttpResponse.json({
            enwiki: {
              badges: [],
              title: "Se7en",
              url: "https://en.wikipedia.org/wiki/Se7en",
            },
          });
        },
      ),
    );

    await getWikipediaUrl("Q190054");

    await expect(getWikipediaUrl("Q190054")).resolves.toBe(
      "https://en.wikipedia.org/wiki/Se7en",
    );
    expect(requests).toBe(1);
  });

  it("should look an item up again when its cached sitelinks are in an older shape", async () => {
    await getCache({ namespace: "wikidata" }).set(
      "Q190056",
      "https://en.wikipedia.org/wiki/Fight_Club",
    );

    server.use(
      http.get(
        "https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q190056/sitelinks",
        () =>
          HttpResponse.json({
            enwiki: {
              badges: [],
              title: "Alien (film)",
              url: "https://en.wikipedia.org/wiki/Alien_(film)",
            },
          }),
      ),
    );

    await expect(getWikipediaUrl("Q190056")).resolves.toBe(
      "https://en.wikipedia.org/wiki/Alien_(film)",
    );
  });

  it("should ask Wikidata again after a failed lookup", async () => {
    let requests = 0;

    server.use(
      http.get(
        "https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q190055/sitelinks",
        () => {
          requests += 1;

          return requests === 1
            ? HttpResponse.json(
                { code: "unexpected-error", message: "Unexpected error" },
                { status: 500 },
              )
            : HttpResponse.json({
                enwiki: {
                  badges: [],
                  title: "Fight Club",
                  url: "https://en.wikipedia.org/wiki/Fight_Club",
                },
              });
        },
      ),
    );

    await expect(getWikipediaUrl("Q190055")).rejects.toThrow(
      "Wikidata responded 500",
    );
    await expect(getWikipediaUrl("Q190055")).resolves.toBe(
      "https://en.wikipedia.org/wiki/Fight_Club",
    );
  });

  it("should throw with Wikidata's error as the cause when the lookup fails", async () => {
    server.use(
      http.get(
        "https://www.wikidata.org/w/rest.php/wikibase/v1/entities/items/Q190052/sitelinks",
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
