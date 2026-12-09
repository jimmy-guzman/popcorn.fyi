import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { watchProviderTvList } from "@/integrations/tmdb/gen/sdk.gen";
import { orEmpty } from "@/lib/array";

/** Lists the services TMDB tracks TV offers for, across every country. Throws when TMDB fails. */
export const getTvProviders = createServerOnlyFn(async () => {
  const { data } = await watchProviderTvList({
    client: tmdbClient,
    throwOnError: true,
  });

  return orEmpty(data.results);
});

const tvProvidersFn = createServerFn({ method: "GET" }).handler(
  async () => await getTvProviders(),
);

export const tvProvidersOptions = () =>
  queryOptions({
    queryFn: async () => await tvProvidersFn(),
    queryKey: ["tv", "providers", "list"],
  });
