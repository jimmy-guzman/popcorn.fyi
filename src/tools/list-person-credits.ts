import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import { groupBy, isTruthy, sortBy } from "remeda";
import * as v from "valibot";

import { getPersonCredits } from "@/data/people/details.credits";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

import { summarizeTitle } from "./title-summary";

// A long career runs to hundreds of credits, and the model reads every one it is given.
const RESULT_LIMIT = 20;

const isTitle = <T extends { media_type?: string }>(
  credit: T,
): credit is T & { media_type: "movie" | "tv" } =>
  credit.media_type === "movie" || credit.media_type === "tv";

export const listPersonCredits = toolDefinition({
  description:
    "List the movies and TV shows one person worked on, best known first, with the character they played or the job they did. Use it for requests like 'what else has she been in'.",
  inputSchema: toStandardJsonSchema(
    v.object({
      mediaType: v.optional(
        v.pipe(
          v.picklist(["movie", "tv"]),
          v.description("Leave out to list both movies and TV shows"),
        ),
      ),
      personId: v.pipe(
        v.number(),
        v.integer(),
        v.description("The person's id, from find_people or get_title"),
      ),
    }),
  ),
  name: "list_person_credits",
  outputSchema: toStandardJsonSchema(
    v.array(
      v.object({
        id: v.number(),
        mediaType: v.picklist(["movie", "tv"]),
        name: v.optional(v.string()),
        overview: v.optional(v.string()),
        posterPath: v.optional(v.string()),
        rating: v.optional(v.number()),
        roles: v.array(v.string()),
        year: v.optional(v.number()),
      }),
    ),
  ),
}).server(async ({ mediaType, personId }) => {
  const { cast, crew } = await getPersonCredits(personId);

  const credits = [
    ...orEmpty(cast).map((credit) => ({ ...credit, role: credit.character })),
    ...orEmpty(crew).map((credit) => ({ ...credit, role: credit.job })),
  ]
    .filter(isTitle)
    .filter(hasId)
    .filter(
      (credit) => mediaType === undefined || credit.media_type === mediaType,
    );

  // A person who directs and stars in one title has a credit for each, and the list shows the title once.
  const byTitle = Object.values(
    groupBy(credits, (credit) => `${credit.media_type}:${credit.id}`),
  );

  return sortBy(byTitle, [([credit]) => credit.vote_count ?? 0, "desc"])
    .slice(0, RESULT_LIMIT)
    .map((group) => ({
      ...summarizeTitle(group[0].media_type, group[0]),
      roles: group.map((credit) => credit.role).filter(isTruthy),
    }));
});
