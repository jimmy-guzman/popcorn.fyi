import { isTruthy } from "remeda";
import * as v from "valibot";

// A longer overview costs tokens on every later turn, since the client sends tool results back with the conversation.
const OVERVIEW_LIMIT = 240;

export const RESULT_LIMIT = 10;

interface TmdbTitle {
  first_air_date?: string | undefined;
  id: number;
  name?: string | undefined;
  overview?: string | undefined;
  poster_path?: string | undefined;
  release_date?: string | undefined;
  title?: string | undefined;
  vote_average?: number | undefined;
}

/** A title as a tool returns it to the model. */
export const TitleSummarySchema = v.object({
  id: v.number(),
  mediaType: v.picklist(["movie", "tv"]),
  name: v.optional(v.string()),
  overview: v.optional(v.string()),
  posterPath: v.optional(v.string()),
  rating: v.optional(v.number()),
  releaseDate: v.optional(v.string()),
});

export const TitleSummariesSchema = v.array(TitleSummarySchema);

/** Titles a tool returns from a longer list, and how many the list holds in all. */
export const TitleListSchema = v.object({
  titles: TitleSummariesSchema,
  total: v.number(),
});

/** Trims a TMDB movie or TV show to the fields a tool returns. */
export const summarizeTitle = (mediaType: "movie" | "tv", title: TmdbTitle) => {
  const name = mediaType === "movie" ? title.title : title.name;

  const released =
    mediaType === "movie" ? title.release_date : title.first_air_date;

  return {
    id: title.id,
    mediaType,
    name: isTruthy(name) ? name : undefined,
    overview: isTruthy(title.overview)
      ? title.overview.slice(0, OVERVIEW_LIMIT)
      : undefined,
    posterPath: isTruthy(title.poster_path) ? title.poster_path : undefined,
    rating: isTruthy(title.vote_average)
      ? Math.round(title.vote_average * 10) / 10
      : undefined,
    releaseDate: isTruthy(released) ? released : undefined,
  };
};
