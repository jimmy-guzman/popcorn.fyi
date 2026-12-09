import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import tmdbClient from "@/integrations/tmdb/client";
import { tvSeriesRecommendations } from "@/integrations/tmdb/gen/sdk.gen";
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
        first_air_date: NullableString,
        backdrop_path: NullableString,
        id: v.number(),
        media_type: NullableString,
        name: NullableString,
        original_language: NullableString,
        original_name: NullableString,
        overview: NullableString,
        poster_path: NullableString,
        vote_average: NullableNumber,
        vote_count: NullableNumber,
      }),
    ),
  ),
});

/** Lists the TV shows TMDB recommends for a TV show. Throws when TMDB fails or has no such show. */
export const getTvRecommendations = createServerOnlyFn(async (id: number) => {
  const { data } = await tvSeriesRecommendations({
    client: tmdbClient,
    path: { series_id: id },
    throwOnError: true,
  });

  return v.parse(RecommendationsSchema, data);
});

const tvRecommendationsFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async ({ data }) => await getTvRecommendations(data));

export const tvRecommendationsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await tvRecommendationsFn({ data: id }),
    queryKey: ["tv", "details", id, "recommendations"],
  });
