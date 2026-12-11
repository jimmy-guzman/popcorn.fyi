import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import { isTruthy, sortBy } from "remeda";
import * as v from "valibot";

import { getCollection } from "@/data/collection";
import { orEmpty } from "@/lib/array";

import { summarizeTitle, TitleSummariesSchema } from "./title-summary";

export const listCollectionMovies = toolDefinition({
  description:
    "List every movie in a collection, such as a film series, oldest first. No tool finds a collection, so an id comes only from the page the visitor is on.",
  inputSchema: toStandardJsonSchema(
    v.object({
      id: v.pipe(v.number(), v.integer(), v.minValue(1)),
    }),
  ),
  name: "list_collection_movies",
  outputSchema: toStandardJsonSchema(TitleSummariesSchema),
}).server(async ({ id }) => {
  const { parts } = await getCollection(id);

  // TMDB sends an empty date for a movie that has none yet, which goes last.
  return sortBy(orEmpty(parts), (movie) =>
    isTruthy(movie.release_date) ? movie.release_date : "9999",
  ).map((movie) => summarizeTitle("movie", movie));
});
