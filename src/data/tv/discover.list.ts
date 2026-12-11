import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import tmdbClient from "@/integrations/tmdb/client";
import { discoverTv } from "@/integrations/tmdb/gen/sdk.gen";
import type { DiscoverTvData } from "@/integrations/tmdb/gen/types.gen";
import { TvOrderSchema } from "@/schemas/discover-order";
import { PaginationSchema } from "@/schemas/pagination";
import { Filter } from "@/schemas/utils";

export const DiscoverSchema = v.intersect([
  PaginationSchema,
  v.object({
    first_air_date_gte: Filter,
    first_air_date_lte: Filter,
    sort_by: v.optional(
      v.fallback(TvOrderSchema, "popularity.desc"),
      "popularity.desc",
    ),
    watch_region: v.optional(v.fallback(v.string(), "US"), "US"),
    with_companies: Filter,
    with_genres: Filter,
    with_original_language: Filter,
    with_watch_providers: Filter,
  }),
]);

/** Lists the TV shows that match a TMDB discover query. Throws when TMDB fails. */
export const discoverTvShows = createServerOnlyFn(
  async (query: NonNullable<DiscoverTvData["query"]>) => {
    const { data } = await discoverTv({
      client: tmdbClient,
      query,
      throwOnError: true,
    });

    return data;
  },
);

const discoverTvFn = createServerFn({ method: "GET" })
  .validator(DiscoverSchema)
  .handler(
    async ({ data: { first_air_date_gte, first_air_date_lte, ...filters } }) =>
      await discoverTvShows({
        ...filters,
        "first_air_date.gte": first_air_date_gte,
        "first_air_date.lte": first_air_date_lte,
      }),
  );

export const discoverTvOptions = (query: v.InferInput<typeof DiscoverSchema>) =>
  queryOptions({
    queryFn: async () => await discoverTvFn({ data: query }),
    queryKey: ["tv", "list", "discover", query],
  });
