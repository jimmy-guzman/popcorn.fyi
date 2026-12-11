import { createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { searchPerson } from "@/integrations/tmdb/gen/sdk.gen";
import { orEmpty } from "@/lib/array";

/** Searches people by name. Throws when TMDB fails. */
export const searchPeople = createServerOnlyFn(async (query: string) => {
  const { data } = await searchPerson({
    client: tmdbClient,
    query: { query },
    throwOnError: true,
  });

  return orEmpty(data.results);
});
