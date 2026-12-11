import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import * as v from "valibot";

import { multiSearch } from "@/data/search.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

import {
  RESULT_LIMIT,
  summarizeTitle,
  TitleSummariesSchema,
} from "./title-summary";

const isTitle = <T extends { media_type?: string }>(
  result: T,
): result is T & { media_type: "movie" | "tv" } =>
  result.media_type === "movie" || result.media_type === "tv";

export const findTitles = toolDefinition({
  description:
    "Find movies and TV shows by name, best match first. Use it to confirm a title exists and to get its id.",
  inputSchema: toStandardJsonSchema(
    v.object({
      query: v.pipe(
        v.string(),
        v.minLength(1),
        v.maxLength(100),
        v.description("A title or part of one, without the year"),
      ),
    }),
  ),
  name: "find_titles",
  outputSchema: toStandardJsonSchema(TitleSummariesSchema),
}).server(async ({ query }) => {
  const { results } = await multiSearch({ page: 1, q: query });

  return orEmpty(results)
    .filter(isTitle)
    .filter(hasId)
    .slice(0, RESULT_LIMIT)
    .map((result) => summarizeTitle(result.media_type, result));
});
