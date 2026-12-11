import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { tvSeriesWatchProviders } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

/** Lists a TV show's offers in every country. Throws when TMDB fails or has no such id. */
export const getTvWatchProviders = createServerOnlyFn(async (id: number) => {
  const { data } = await tvSeriesWatchProviders({
    client: tmdbClient,
    path: { series_id: id },
    throwOnError: true,
  });

  return data;
});

const tvSeriesProvidersFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async ({ data }) => await getTvWatchProviders(data));

export const tvSeriesProvidersOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await tvSeriesProvidersFn({ data: id }),
    queryKey: ["tv", "details", id, "providers"],
  });
