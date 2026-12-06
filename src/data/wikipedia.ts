import { createServerOnlyFn } from "@tanstack/react-start";

import wikiDataClient from "@/integrations/wikidata/client";
import { getSitelink } from "@/integrations/wikidata/gen/sdk.gen";

/**
 * Looks up the English Wikipedia article for a Wikidata item. A plain
 * server-only function, since server functions call it in-process and a
 * production build registers only the server functions a client calls.
 */
export const getWikipediaUrl = createServerOnlyFn(
  async (wikidataId: string) => {
    const { data } = await getSitelink({
      client: wikiDataClient,
      path: { item_id: wikidataId, site_id: "enwiki" },
      throwOnError: true,
    });

    return data.url;
  },
);
