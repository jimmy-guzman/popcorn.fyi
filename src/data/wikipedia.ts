import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import wikiDataClient from "@/integrations/wikidata/client";
import { getSitelinks } from "@/integrations/wikidata/gen/sdk.gen";
import { WikidataIdSchema } from "@/schemas/wikidata-id";

const SitelinksSchema = v.record(v.string(), v.object({ url: v.string() }));

/**
 * Looks up every Wikimedia article for a Wikidata item, keyed by site id such
 * as `enwiki`. Returns an empty map for an item Wikidata does not have, and
 * throws on any other failed response.
 */
const fetchSitelinks = async (wikidataId: string) => {
  const { data, error, response } = await getSitelinks({
    client: wikiDataClient,
    path: { item_id: wikidataId },
  });

  if (response?.status === 404) {
    return {};
  }

  if (data === undefined) {
    throw new Error(
      `Wikidata responded ${response?.status ?? "without a response"}`,
      { cause: error },
    );
  }

  return v.parse(SitelinksSchema, data);
};

/**
 * Looks up the English Wikipedia article for a Wikidata item. Returns `null`
 * when the item has no English article, and throws when Wikidata fails.
 */
export const getWikipediaUrl = createServerOnlyFn(
  async (wikidataId: string) => {
    const sitelinks = await fetchSitelinks(wikidataId);

    return sitelinks.enwiki?.url ?? null;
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
