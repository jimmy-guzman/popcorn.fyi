import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import tmdbClient from "@/integrations/tmdb/client";
import { discoverMovie } from "@/integrations/tmdb/gen/sdk.gen";
import type { DiscoverMovieData } from "@/integrations/tmdb/gen/types.gen";
import { PaginationSchema } from "@/schemas/pagination";
import { Filter } from "@/schemas/utils";

const SortSchema = v.optional(
  v.fallback(
    v.union([
      v.literal("original_title.asc"),
      v.literal("original_title.desc"),
      v.literal("popularity.asc"),
      v.literal("popularity.desc"),
      v.literal("revenue.asc"),
      v.literal("revenue.desc"),
      v.literal("primary_release_date.asc"),
      v.literal("primary_release_date.desc"),
      v.literal("title.asc"),
      v.literal("title.desc"),
      v.literal("vote_average.asc"),
      v.literal("vote_average.desc"),
      v.literal("vote_count.asc"),
      v.literal("vote_count.desc"),
    ]),
    "popularity.desc",
  ),
  "popularity.desc",
);

export const DiscoverSchema = v.intersect([
  PaginationSchema,
  v.object({
    primary_release_date_gte: Filter,
    primary_release_date_lte: Filter,
    sort_by: SortSchema,
    watch_region: v.optional(v.fallback(v.string(), "US"), "US"),
    with_companies: Filter,
    with_genres: Filter,
    with_original_language: Filter,
    with_watch_providers: Filter,
  }),
]);

/** Lists the movies that match a TMDB discover query. Throws when TMDB fails. */
export const discoverMovies = createServerOnlyFn(
  async (query: NonNullable<DiscoverMovieData["query"]>) => {
    const { data } = await discoverMovie({
      client: tmdbClient,
      query,
      throwOnError: true,
    });

    return data;
  },
);

const discoverMoviesFn = createServerFn({ method: "GET" })
  .validator(DiscoverSchema)
  .handler(
    async ({
      data: { primary_release_date_gte, primary_release_date_lte, ...filters },
    }) =>
      await discoverMovies({
        ...filters,
        "primary_release_date.gte": primary_release_date_gte,
        "primary_release_date.lte": primary_release_date_lte,
      }),
  );

export const discoverMoviesOptions = (
  query: v.InferInput<typeof DiscoverSchema>,
) =>
  queryOptions({
    queryFn: async () => await discoverMoviesFn({ data: query }),
    queryKey: ["movie", "list", "discover", query],
  });
