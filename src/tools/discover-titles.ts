import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import { isNonNullish, unique } from "remeda";
import * as v from "valibot";

import { region } from "@/config/region";
import { discoverMovies } from "@/data/movie/discover.list";
import { getMovieGenres } from "@/data/movie/genres.list";
import { discoverTvShows } from "@/data/tv/discover.list";
import { getTvGenres } from "@/data/tv/genres.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { MovieOrderSchema, TvOrderSchema } from "@/schemas/discover-order";
import { PageSchema } from "@/schemas/pagination";

import { summarizeTitle, TitleListSchema } from "./title-summary";

// TMDB's own top rated lists use this floor. Without one, the rating sort leads with titles a handful of people scored 10.
const RATING_VOTE_FLOOR = 200;

// The orders the model picks first. Rating and newest come with a limit that keeps titles nobody has seen out of an answer, which a discover page does not have.
const sorts = {
  movie: {
    newest: "primary_release_date.desc",
    popularity: "popularity.desc",
    rating: "vote_average.desc",
  },
  tv: {
    newest: "first_air_date.desc",
    popularity: "popularity.desc",
    rating: "vote_average.desc",
  },
} as const;

const listGenres = (genres: { id?: number; name?: string }[]) =>
  genres.map((genre) => `${genre.id} ${genre.name}`).join(", ");

/** TMDB's count of every title that matches, which tells the model how much of the list one page shows. Throws when TMDB leaves it out. */
const readTotal = (total: number | null | undefined) => {
  if (!isNonNullish(total)) {
    throw new Error("TMDB sent a discover page without total_results");
  }

  return total;
};

// The model sends an empty list to mean no filter, and an empty parameter is not the same request as a missing one.
const joinIds = (ids: number[] | undefined, separator: string) =>
  isNonNullish(ids) && ids.length > 0 ? ids.join(separator) : undefined;

const NamedOrderSchema = v.picklist(["popularity", "rating", "newest"]);

const Ids = v.array(v.pipe(v.number(), v.integer()));
const IsoDate = v.pipe(v.string(), v.isoDate());
const Minutes = v.pipe(v.number(), v.integer(), v.minValue(1));

/** Lists the genre ids `discoverTitles` accepts, as text for the model's instructions. */
export const describeGenres = async () => {
  const [movieGenres, tvGenres] = await Promise.all([
    getMovieGenres(),
    getTvGenres(),
  ]);

  return [
    `Movie genre ids: ${listGenres(movieGenres)}`,
    `TV genre ids: ${listGenres(tvGenres)}`,
  ].join("\n");
};

export const discoverTitles = toolDefinition({
  description:
    "List movies or TV shows that match filters, with how many match in all. Every filter is optional and they combine. Genre ids are in your instructions. Get keyword ids from find_keywords, person ids from find_people, and service ids from find_services.",
  inputSchema: toStandardJsonSchema(
    v.object({
      companyIds: v.optional(
        v.pipe(
          Ids,
          v.description(
            "A title must come from at least one of these production companies. No tool finds a company, so an id comes only from the page the visitor is on",
          ),
        ),
      ),
      genreIds: v.optional(
        v.pipe(Ids, v.description("A title must have every one of these")),
      ),
      keywordIds: v.optional(
        v.pipe(Ids, v.description("A title must have at least one of these")),
      ),
      maxRuntime: v.optional(
        v.pipe(Minutes, v.description("Longest runtime, in minutes")),
      ),
      mediaType: v.picklist(["movie", "tv"]),
      minRuntime: v.optional(
        v.pipe(Minutes, v.description("Shortest runtime, in minutes")),
      ),
      originalLanguage: v.optional(
        v.pipe(
          v.string(),
          v.length(2),
          v.description("ISO 639-1 code, such as ko for Korean"),
        ),
      ),
      page: v.optional(
        v.pipe(
          PageSchema,
          v.description(
            "Which page of the list to return, each with up to 20 titles. Pass it only for the page the visitor is on, or the next page when they ask for more of a list. Without it you get page 1",
          ),
        ),
      ),
      personIds: v.optional(
        v.pipe(
          Ids,
          v.description(
            "Movies only. Every one of these people must be in the cast or crew",
          ),
        ),
      ),
      releasedFrom: v.optional(
        v.pipe(IsoDate, v.description("Earliest release date, YYYY-MM-DD")),
      ),
      releasedTo: v.optional(
        v.pipe(IsoDate, v.description("Latest release date, YYYY-MM-DD")),
      ),
      serviceIds: v.optional(
        v.pipe(
          Ids,
          v.description(
            "A title must be on at least one of these, to stream, rent, or buy",
          ),
        ),
      ),
      serviceRegion: v.optional(
        v.pipe(
          v.string(),
          v.length(2),
          v.description(
            `The country to look for serviceIds in, as an ISO 3166-1 code such as GB. ${region.code} is the default. Pass another only when the page the visitor is on names it`,
          ),
        ),
      ),
      sortBy: v.optional(
        v.pipe(
          v.picklist(
            unique([
              ...NamedOrderSchema.options,
              ...MovieOrderSchema.options,
              ...TvOrderSchema.options,
            ]),
          ),
          v.description(
            "popularity is the default. rating lists the best rated first, for requests like 'the best'. newest lists the latest released first. An order with a direction, such as popularity.asc for the least popular first, lists titles exactly as the discover page does. Use one when the page the visitor is on names it, or when they ask for an order the first three do not cover, such as the highest grossing. Use vote_average only when the page names it, since it leads with titles almost nobody has rated. Movies have no first_air_date, name, or original_name order, and TV shows have no primary_release_date, title, original_title, or revenue order",
          ),
        ),
      ),
    }),
  ),
  name: "discover_titles",
  outputSchema: toStandardJsonSchema(TitleListSchema),
}).server(async (input) => {
  const sortBy = input.sortBy ?? "popularity";

  const today = new Date().toISOString().slice(0, 10);

  const startsLater =
    isNonNullish(input.releasedFrom) && input.releasedFrom > today;

  // Sorted by date with no end, TMDB leads with titles announced for years from now. A request that starts after today asks for those.
  const releasedTo =
    sortBy === "newest" && !startsLater
      ? (input.releasedTo ?? today)
      : input.releasedTo;

  const filters = {
    "page": input.page ?? 1,
    "vote_count.gte": sortBy === "rating" ? RATING_VOTE_FLOOR : undefined,
    "watch_region": input.serviceRegion ?? region.code,
    "with_companies": joinIds(input.companyIds, "|"),
    "with_genres": joinIds(input.genreIds, ","),
    "with_keywords": joinIds(input.keywordIds, "|"),
    "with_original_language": input.originalLanguage,
    "with_runtime.gte": input.minRuntime,
    "with_runtime.lte": input.maxRuntime,
    "with_watch_providers": joinIds(input.serviceIds, "|"),
  };

  if (input.mediaType === "movie") {
    const { results, total_results } = await discoverMovies({
      ...filters,
      "primary_release_date.gte": input.releasedFrom,
      "primary_release_date.lte": releasedTo,
      "sort_by": v.is(NamedOrderSchema, sortBy)
        ? sorts.movie[sortBy]
        : v.parse(MovieOrderSchema, sortBy),
      "with_people": joinIds(input.personIds, ","),
    });

    return {
      titles: orEmpty(results)
        .filter(hasId)
        .map((movie) => summarizeTitle("movie", movie)),
      total: readTotal(total_results),
    };
  }

  if (isNonNullish(joinIds(input.personIds, ","))) {
    throw new Error(
      "TMDB cannot filter TV shows by person. Use list_person_credits for a person's TV shows.",
    );
  }

  const { results, total_results } = await discoverTvShows({
    ...filters,
    "first_air_date.gte": input.releasedFrom,
    "first_air_date.lte": releasedTo,
    "sort_by": v.is(NamedOrderSchema, sortBy)
      ? sorts.tv[sortBy]
      : v.parse(TvOrderSchema, sortBy),
  });

  return {
    titles: orEmpty(results)
      .filter(hasId)
      .map((show) => summarizeTitle("tv", show)),
    total: readTotal(total_results),
  };
});
