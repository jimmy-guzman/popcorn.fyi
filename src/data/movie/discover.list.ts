import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import tmdbClient from "@/integrations/tmdb/client";
import { discoverMovie } from "@/integrations/tmdb/gen/sdk.gen";
import type { DiscoverMovieData } from "@/integrations/tmdb/gen/types.gen";
import { MovieOrderSchema } from "@/schemas/discover-order";
import { PaginationSchema } from "@/schemas/pagination";
import { Filter } from "@/schemas/utils";

export const DiscoverSchema = v.intersect([
  PaginationSchema,
  v.object({
    primary_release_date_gte: Filter,
    primary_release_date_lte: Filter,
    sort_by: v.optional(
      v.fallback(MovieOrderSchema, "popularity.desc"),
      "popularity.desc",
    ),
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
