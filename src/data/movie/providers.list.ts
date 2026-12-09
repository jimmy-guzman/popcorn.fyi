import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { watchProvidersMovieList } from "@/integrations/tmdb/gen/sdk.gen";
import { orEmpty } from "@/lib/array";

/** Lists the services TMDB tracks movie offers for, across every country. Throws when TMDB fails. */
export const getMovieProviders = createServerOnlyFn(async () => {
  const { data } = await watchProvidersMovieList({
    client: tmdbClient,
    throwOnError: true,
  });

  return orEmpty(data.results);
});

const movieProvidersFn = createServerFn({ method: "GET" }).handler(
  async () => await getMovieProviders(),
);

export const movieProvidersOptions = () =>
  queryOptions({
    queryFn: async () => await movieProvidersFn(),
    queryKey: ["movie", "providers", "list"],
  });
