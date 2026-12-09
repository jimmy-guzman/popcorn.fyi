import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import { isNonNullish } from "remeda";
import * as v from "valibot";

import { region } from "@/config/region";
import { discoverMovies } from "@/data/movie/discover.list";
import { getMovieGenres } from "@/data/movie/genres.list";
import { discoverTvShows } from "@/data/tv/discover.list";
import { getTvGenres } from "@/data/tv/genres.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

import {
  RESULT_LIMIT,
  summarizeTitle,
  TitleSummariesSchema,
} from "./title-summary";

// TMDB's own top rated lists use this floor. Without one, the rating sort leads with titles a handful of people scored 10.
const RATING_VOTE_FLOOR = 200;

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

// The model sends an empty list to mean no filter, and an empty parameter is not the same request as a missing one.
const joinIds = (ids: number[] | undefined, separator: string) =>
  isNonNullish(ids) && ids.length > 0 ? ids.join(separator) : undefined;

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
    "List movies or TV shows that match filters. Every filter is optional and they combine. Genre ids are in your instructions. Get keyword ids from find_keywords, person ids from find_people, and service ids from find_services.",
  inputSchema: toStandardJsonSchema(
    v.object({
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
          v.description("A title must stream on at least one of these"),
        ),
      ),
      sortBy: v.optional(
        v.pipe(
          v.picklist(["popularity", "rating", "newest"]),
          v.description(
            "popularity is the default. rating lists the best rated first, for requests like 'the best'. newest lists the latest released first.",
          ),
        ),
      ),
    }),
  ),
  name: "discover_titles",
  outputSchema: toStandardJsonSchema(TitleSummariesSchema),
}).server(async (input) => {
  const sortBy = input.sortBy ?? "popularity";

  // Sorted by date with no end, TMDB leads with titles announced for years from now.
  const releasedTo =
    sortBy === "newest"
      ? (input.releasedTo ?? new Date().toISOString().slice(0, 10))
      : input.releasedTo;

  const filters = {
    "page": 1,
    "vote_count.gte": sortBy === "rating" ? RATING_VOTE_FLOOR : undefined,
    "watch_region": region.code,
    "with_genres": joinIds(input.genreIds, ","),
    "with_keywords": joinIds(input.keywordIds, "|"),
    "with_original_language": input.originalLanguage,
    "with_runtime.gte": input.minRuntime,
    "with_runtime.lte": input.maxRuntime,
    "with_watch_providers": joinIds(input.serviceIds, "|"),
  };

  if (input.mediaType === "movie") {
    const { results } = await discoverMovies({
      ...filters,
      "primary_release_date.gte": input.releasedFrom,
      "primary_release_date.lte": releasedTo,
      "sort_by": sorts.movie[sortBy],
      "with_people": joinIds(input.personIds, ","),
    });

    return orEmpty(results)
      .filter(hasId)
      .slice(0, RESULT_LIMIT)
      .map((movie) => summarizeTitle("movie", movie));
  }

  if (isNonNullish(joinIds(input.personIds, ","))) {
    throw new Error(
      "TMDB cannot filter TV shows by person. Use list_person_credits for a person's TV shows.",
    );
  }

  const { results } = await discoverTvShows({
    ...filters,
    "first_air_date.gte": input.releasedFrom,
    "first_air_date.lte": releasedTo,
    "sort_by": sorts.tv[sortBy],
  });

  return orEmpty(results)
    .filter(hasId)
    .slice(0, RESULT_LIMIT)
    .map((show) => summarizeTitle("tv", show));
});
