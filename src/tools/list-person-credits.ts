import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import { groupBy, isNonNullish, isTruthy, omit, sortBy } from "remeda";
import * as v from "valibot";

import { getPersonCredits } from "@/data/people/details.credits";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

import { summarizeTitle, TitleSummarySchema } from "./title-summary";

// A long career runs to hundreds of credits, and the model reads every one it is given.
const RESULT_LIMIT = 20;

// TMDB's own top rated lists use this floor, as discover_titles does. Without one, a rating order leads with titles a handful of people scored.
const RATING_VOTE_FLOOR = 200;

const isTitle = <T extends { media_type?: string }>(
  credit: T,
): credit is T & { media_type: "movie" | "tv" } =>
  credit.media_type === "movie" || credit.media_type === "tv";

type CreditedTitle = ReturnType<typeof summarizeTitle> & {
  roles: string[];
  // The rating a title shows is rounded to a tenth, so two titles can show the same rating and still rank apart.
  voteAverage: number | undefined;
  votes: number;
};

const isRated = (
  title: CreditedTitle,
): title is CreditedTitle & { voteAverage: number } =>
  isNonNullish(title.voteAverage) && title.votes >= RATING_VOTE_FLOOR;

const OrderSchema = v.picklist([
  "best_known",
  "newest",
  "best_rated",
  "worst_rated",
]);

const orders = {
  best_known: (titles: CreditedTitle[]) =>
    sortBy(titles, [(title) => title.votes, "desc"]),
  best_rated: (titles: CreditedTitle[]) =>
    sortBy(titles.filter(isRated), [(title) => title.voteAverage, "desc"]),
  // An announced title often has no date yet, and it comes out after every title that has one.
  newest: (titles: CreditedTitle[]) =>
    sortBy(
      titles,
      [(title) => isTruthy(title.releaseDate), "asc"],
      [(title) => title.releaseDate ?? "", "desc"],
    ),
  worst_rated: (titles: CreditedTitle[]) =>
    sortBy(titles.filter(isRated), [(title) => title.voteAverage, "asc"]),
} satisfies Record<
  v.InferOutput<typeof OrderSchema>,
  (titles: CreditedTitle[]) => CreditedTitle[]
>;

export const listPersonCredits = toolDefinition({
  description:
    "List up to 20 of the movies and TV shows one person worked on, with the character they played or the job they did, and how many the order lists in all. Use it for requests like 'what else has she been in'. Pick the order that answers the request: newest for what they did lately or have coming up, and best_rated or worst_rated for their best or worst.",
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
      sortBy: v.optional(
        v.pipe(
          OrderSchema,
          v.description(
            `best_known is the default. newest lists announced titles with no date first, then the latest released. best_rated and worst_rated leave out titles with fewer than ${RATING_VOTE_FLOOR} votes`,
          ),
        ),
      ),
    }),
  ),
  name: "list_person_credits",
  outputSchema: toStandardJsonSchema(
    v.object({
      titles: v.array(
        v.object({
          ...TitleSummarySchema.entries,
          roles: v.array(v.string()),
        }),
      ),
      total: v.number(),
    }),
  ),
}).server(async ({ mediaType, personId, sortBy: order = "best_known" }) => {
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

  const titles = byTitle.map((group) => ({
    ...summarizeTitle(group[0].media_type, group[0]),
    roles: group.map((credit) => credit.role).filter(isTruthy),
    voteAverage: group[0].vote_average,
    votes: group[0].vote_count ?? 0,
  }));

  const ordered = orders[order](titles);

  return {
    titles: ordered
      .slice(0, RESULT_LIMIT)
      .map((title) => omit(title, ["voteAverage", "votes"])),
    total: ordered.length,
  };
});
