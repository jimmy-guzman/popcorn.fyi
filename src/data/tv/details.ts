import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { tvSeriesDetails } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

/** Looks up a TV show. Throws when TMDB fails or has no such id. */
export const getTvDetails = createServerOnlyFn(async (id: number) => {
  const { data } = await tvSeriesDetails({
    client: tmdbClient,
    path: { series_id: id },
    throwOnError: true,
  });

  return data;
});

const tvDetailsFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async ({ data }) => {
    // TMDB's types give this field `unknown`, which a server function cannot serialize.
    const { next_episode_to_air, ...rest } = await getTvDetails(data);

    return rest;
  });

export const tvDetailsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await tvDetailsFn({ data: id }),
    queryKey: ["tv", "details", id],
  });
