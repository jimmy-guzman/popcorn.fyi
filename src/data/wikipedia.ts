import { createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import wikiDataClient from "@/integrations/wikidata/client";
import { getSitelink } from "@/integrations/wikidata/gen/sdk.gen";

/**
 * Looks up the English Wikipedia article for a Wikidata item. Returns `null`
 * when the item has no English article, and throws on any other failed
 * response. A plain server-only function, since server functions call it
 * in-process and a production build registers only the server functions a
 * client calls.
 */
export const getWikipediaUrl = createServerOnlyFn(
  async (wikidataId: string) => {
    const { data, error, response } = await getSitelink({
      client: wikiDataClient,
      path: { item_id: wikidataId, site_id: "enwiki" },
    });

    if (response?.status === 404) {
      return null;
    }

    if (data === undefined) {
      throw new Error(
        `Wikidata responded ${response?.status ?? "without a response"}`,
        { cause: error },
      );
    }

    return v.parse(v.string(), data.url);
  },
);
