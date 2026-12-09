import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { movieWatchProviders } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

/** Lists a movie's offers in every country. Throws when TMDB fails or has no such id. */
export const getMovieWatchProviders = createServerOnlyFn(async (id: number) => {
  const { data } = await movieWatchProviders({
    client: tmdbClient,
    path: { movie_id: id },
    throwOnError: true,
  });

  return data;
});

const movieProvidersFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async ({ data }) => await getMovieWatchProviders(data));

export const movieProvidersOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await movieProvidersFn({ data: id }),
    queryKey: ["movie", "details", id, "providers"],
  });
