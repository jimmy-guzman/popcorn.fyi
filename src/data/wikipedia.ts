import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import wikiDataClient from "@/integrations/wikidata/client";
import { getSitelink } from "@/integrations/wikidata/gen/sdk.gen";
import { WikidataIdSchema } from "@/schemas/wikidata-id";

/**
 * Looks up the English Wikipedia article for a Wikidata item. Returns `null`
 * when the item has no English article, and throws on any other failed
 * response.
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

// Keep a client-side caller: a TanStack Start production build leaves out a server function that only other server functions' handlers call, and calling it throws "Server function info not found" (TanStack/router#8731).
const wikipediaFn = createServerFn({ method: "GET" })
  .validator(WikidataIdSchema)
  .handler(async ({ data }) => await getWikipediaUrl(data));

// Wikidata rate-limits, and a retry sent straight after a 429 lands inside the same limit. A failure hides only the Wikipedia link, and the next visit looks it up again.
export const wikipediaOptions = (wikidataId: string) =>
  queryOptions({
    queryFn: async () => await wikipediaFn({ data: wikidataId }),
    queryKey: ["wikipedia", wikidataId],
    retry: false,
  });
