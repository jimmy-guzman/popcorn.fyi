import * as v from "valibot";

import { filmographySorts } from "@/lib/filmography";

export const FilmographySearchSchema = v.object({
  department: v.fallback(v.optional(v.string()), undefined),
  sort: v.fallback(v.optional(v.picklist(filmographySorts)), undefined),
  type: v.fallback(v.optional(v.picklist(["movie", "tv"])), undefined),
});

export type FilmographySearch = v.InferOutput<typeof FilmographySearchSchema>;
