import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import * as v from "valibot";

import { getMovieRecommendations } from "@/data/movie/details.recommendations";
import { getTvRecommendations } from "@/data/tv/details.recommendations";
import { orEmpty } from "@/lib/array";

import {
  RESULT_LIMIT,
  summarizeTitle,
  TitleSummariesSchema,
} from "./title-summary";

export const recommendTitles = toolDefinition({
  description:
    "List the titles TMDB recommends for one movie or TV show, for requests like 'more like this'. A movie returns movies and a TV show returns TV shows.",
  inputSchema: toStandardJsonSchema(
    v.object({
      id: v.pipe(
        v.number(),
        v.integer(),
        v.description("The title's id, from find_titles"),
      ),
      mediaType: v.picklist(["movie", "tv"]),
    }),
  ),
  name: "recommend_titles",
  outputSchema: toStandardJsonSchema(TitleSummariesSchema),
}).server(async ({ id, mediaType }) => {
  const { results } =
    mediaType === "movie"
      ? await getMovieRecommendations(id)
      : await getTvRecommendations(id);

  return orEmpty(results)
    .slice(0, RESULT_LIMIT)
    .map((title) => summarizeTitle(mediaType, title));
});
