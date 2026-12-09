import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import tmdbClient from "@/integrations/tmdb/client";
import { discoverTv } from "@/integrations/tmdb/gen/sdk.gen";
import type { DiscoverTvData } from "@/integrations/tmdb/gen/types.gen";
import { PaginationSchema } from "@/schemas/pagination";
import { Filter } from "@/schemas/utils";

export const DiscoverSchema = v.intersect([
  PaginationSchema,
  v.object({
    first_air_date_gte: Filter,
    first_air_date_lte: Filter,
    sort_by: v.optional(
      v.fallback(
        v.union([
          v.literal("first_air_date.asc"),
          v.literal("first_air_date.desc"),
          v.literal("name.asc"),
          v.literal("name.desc"),
          v.literal("original_name.asc"),
          v.literal("original_name.desc"),
          v.literal("popularity.asc"),
          v.literal("popularity.desc"),
          v.literal("vote_average.asc"),
          v.literal("vote_average.desc"),
          v.literal("vote_count.asc"),
          v.literal("vote_count.desc"),
        ]),
        "popularity.desc",
      ),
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
