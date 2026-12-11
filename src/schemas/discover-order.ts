import * as v from "valibot";

/** The orders TMDB lists discovered movies in, which are the ones the discover page offers. */
export const MovieOrderSchema = v.picklist([
  "original_title.asc",
  "original_title.desc",
  "popularity.asc",
  "popularity.desc",
  "revenue.asc",
  "revenue.desc",
  "primary_release_date.asc",
  "primary_release_date.desc",
  "title.asc",
  "title.desc",
  "vote_average.asc",
  "vote_average.desc",
  "vote_count.asc",
  "vote_count.desc",
]);

/** The orders TMDB lists discovered TV shows in, which are the ones the discover page offers. */
export const TvOrderSchema = v.picklist([
  "first_air_date.asc",
  "first_air_date.desc",
  "name.asc",
  "name.desc",
  "original_name.asc",
  "original_name.desc",
  "popularity.asc",
  "popularity.desc",
  "vote_average.asc",
  "vote_average.desc",
  "vote_count.asc",
  "vote_count.desc",
]);
