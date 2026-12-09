import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { searchKeywords } from "@/data/keyword.search";
import { hasId } from "@/lib/predicates";

const RESULT_LIMIT = 10;

export const findKeywords = toolDefinition({
  description:
    "Find TMDB keywords, the tags a title is filed under, such as heist, time travel, or based on a true story. Use it to get keyword ids for discover_titles when a request names a theme that is not a genre.",
  inputSchema: toStandardJsonSchema(
    v.object({
      text: v.pipe(
        v.string(),
        v.minLength(1),
        v.maxLength(100),
        v.description("One theme, in one or two words"),
      ),
    }),
  ),
  name: "find_keywords",
  outputSchema: toStandardJsonSchema(
    v.array(v.object({ id: v.number(), name: v.optional(v.string()) })),
  ),
}).server(async ({ text }) => {
  const keywords = await searchKeywords(text);

  return keywords
    .filter(hasId)
    .slice(0, RESULT_LIMIT)
    .map((keyword) => ({
      id: keyword.id,
      name: isTruthy(keyword.name) ? keyword.name : undefined,
    }));
});
