import * as v from "valibot";

export const ExternalIdsSchema = v.object({
  imdb_url: v.optional(v.string()),
  wikidata_id: v.nullish(v.string()),
});

export type ExternalIds = v.InferOutput<typeof ExternalIdsSchema>;
