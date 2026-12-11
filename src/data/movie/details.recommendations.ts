import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import tmdbClient from "@/integrations/tmdb/client";
import { movieRecommendations } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";
import { NullableNumber, NullableString } from "@/schemas/utils";

/**
 * TMDB's OpenAPI spec types this response as an untyped index signature, so the
 * generated types are unusable. Validate the fields the cards need instead.
 */
const RecommendationsSchema = v.object({
  results: v.optional(
    v.array(
      v.object({
        backdrop_path: NullableString,
        id: v.number(),
        media_type: NullableString,
        original_title: NullableString,
        original_language: NullableString,
        overview: NullableString,
        poster_path: NullableString,
        release_date: NullableString,
        title: NullableString,
        vote_average: NullableNumber,
        vote_count: NullableNumber,
      }),
    ),
  ),
});

/** Lists the movies TMDB recommends for a movie. Throws when TMDB fails or has no such movie. */
export const getMovieRecommendations = createServerOnlyFn(
  async (id: number) => {
    const { data } = await movieRecommendations({
      client: tmdbClient,
      path: { movie_id: id },
      throwOnError: true,
    });

    return v.parse(RecommendationsSchema, data);
  },
);

const movieRecommendationsFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async ({ data }) => await getMovieRecommendations(data));

export const movieRecommendationsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await movieRecommendationsFn({ data: id }),
    queryKey: ["movie", "details", id, "recommendations"],
  });
