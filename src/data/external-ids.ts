import type {
  QueryClient,
  QueryExecuteOptions,
  QueryKey,
} from "@tanstack/react-query";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { wikipediaOptions } from "./wikipedia";

export const ExternalIdsSchema = v.object({
  imdb_url: v.optional(v.string()),
  wikidata_id: v.nullish(v.string()),
});

export type ExternalIds = v.InferOutput<typeof ExternalIdsSchema>;

/**
 * Queries a movie's, TV show's, or person's external ids, then the Wikipedia
 * article their Wikidata id names. Rejects when either lookup fails.
 */
export const prefetchExternalLinks = async <TQueryKey extends QueryKey>(
  queryClient: QueryClient,
  externalOptions: QueryExecuteOptions<
    ExternalIds,
    Error,
    ExternalIds,
    ExternalIds,
    TQueryKey
  >,
) => {
  const { wikidata_id: wikidataId } = await queryClient.query(externalOptions);

  if (isTruthy(wikidataId)) {
    await queryClient.query(wikipediaOptions(wikidataId));
  }
};
