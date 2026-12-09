import { createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { searchKeyword } from "@/integrations/tmdb/gen/sdk.gen";
import { orEmpty } from "@/lib/array";

/** Searches TMDB's keywords, the tags a title is filed under, by text. Throws when TMDB fails. */
export const searchKeywords = createServerOnlyFn(async (query: string) => {
  const { data } = await searchKeyword({
    client: tmdbClient,
    query: { query },
    throwOnError: true,
  });

  return orEmpty(data.results);
});
