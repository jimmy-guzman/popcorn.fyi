import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import tmdbClient from "@/integrations/tmdb/client";
import { collectionDetails } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";
import { NullableNumber, NullableString } from "@/schemas/utils";

/**
 * TMDB's OpenAPI spec declares collection parts with `name`/`original_name`,
 * but the API returns `title`/`original_title`. Validate the real shape.
 */
const CollectionSchema = v.object({
  backdrop_path: NullableString,
  id: NullableNumber,
  name: NullableString,
  overview: NullableString,
  parts: v.optional(
    v.array(
      v.object({
        id: v.number(),
        media_type: NullableString,
        original_title: NullableString,
        poster_path: NullableString,
        release_date: NullableString,
        title: NullableString,
        vote_average: NullableNumber,
      }),
    ),
  ),
  poster_path: NullableString,
});

/** Looks up a collection and the movies in it. Throws when TMDB fails or has no such id. */
export const getCollection = createServerOnlyFn(async (id: number) => {
  const { data } = await collectionDetails({
    client: tmdbClient,
    path: { collection_id: id },
    throwOnError: true,
  });

  return v.parse(CollectionSchema, data);
});

const collectionFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async ({ data }) => await getCollection(data));

export const collectionOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await collectionFn({ data: id }),
    queryKey: ["collection", id],
  });
