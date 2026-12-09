import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import { isNonNullish, isTruthy } from "remeda";
import * as v from "valibot";

import { region } from "@/config/region";
import { getMovieDetails } from "@/data/movie/details";
import { getMovieCredits } from "@/data/movie/details.credits";
import { getMovieWatchProviders } from "@/data/movie/details.providers";
import { getTvDetails } from "@/data/tv/details";
import { getTvCredits } from "@/data/tv/details.credits";
import { getTvWatchProviders } from "@/data/tv/details.providers";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

import { summarizeTitle } from "./title-summary";

const CAST_LIMIT = 10;

interface Named {
  name?: string;
}

interface Service {
  provider_name?: string;
}

// TMDB sends free and ad-supported offers too, which its OpenAPI types leave out.
interface Offers {
  ads?: Service[];
  buy?: Service[];
  flatrate?: Service[];
  free?: Service[];
  rent?: Service[];
}

const listNames = (items: Named[] | undefined) =>
  orEmpty(items)
    .map((item) => item.name)
    .filter(isTruthy);

const listServices = (services: Service[] | undefined) =>
  orEmpty(services)
    .map((service) => service.provider_name)
    .filter(isTruthy);

const listCast = (
  cast: { character?: string; id?: number; name?: string }[] | undefined,
) =>
  orEmpty(cast)
    .filter(hasId)
    .slice(0, CAST_LIMIT)
    .map((member) => ({
      character: isTruthy(member.character) ? member.character : undefined,
      id: member.id,
      name: isTruthy(member.name) ? member.name : undefined,
    }));

/** Groups a title's offers in the site's country by how a visitor pays, or returns nothing when it has none there. */
const listOffers = (offers: Offers | undefined) =>
  isNonNullish(offers)
    ? {
        buy: listServices(offers.buy),
        free: listServices(offers.free),
        freeWithAds: listServices(offers.ads),
        rent: listServices(offers.rent),
        stream: listServices(offers.flatrate),
      }
    : undefined;

const describeMovie = async (id: number) => {
  const [movie, credits, providers] = await Promise.all([
    getMovieDetails(id),
    getMovieCredits(id),
    getMovieWatchProviders(id),
  ]);

  return {
    ...summarizeTitle("movie", { ...movie, id }),
    cast: listCast(credits.cast),
    directors: listNames(
      orEmpty(credits.crew).filter((member) => member.job === "Director"),
    ),
    genres: listNames(movie.genres),
    overview: isTruthy(movie.overview) ? movie.overview : undefined,
    runtimeMinutes: isTruthy(movie.runtime) ? movie.runtime : undefined,
    status: isTruthy(movie.status) ? movie.status : undefined,
    whereToWatch: listOffers(providers.results?.[region.code]),
  };
};

const describeTvShow = async (id: number) => {
  const [show, credits, providers] = await Promise.all([
    getTvDetails(id),
    getTvCredits(id),
    getTvWatchProviders(id),
  ]);

  return {
    ...summarizeTitle("tv", { ...show, id }),
    cast: listCast(credits.cast),
    creators: listNames(show.created_by),
    episodes: isTruthy(show.number_of_episodes)
      ? show.number_of_episodes
      : undefined,
    genres: listNames(show.genres),
    overview: isTruthy(show.overview) ? show.overview : undefined,
    seasons: isTruthy(show.number_of_seasons)
      ? show.number_of_seasons
      : undefined,
    status: isTruthy(show.status) ? show.status : undefined,
    whereToWatch: listOffers(providers.results?.[region.code]),
  };
};

const Names = v.array(v.string());

export const getTitle = toolDefinition({
  description: `Look up one movie or TV show: its full overview, genres, runtime or seasons, directors or creators, top cast, and where to watch it in ${region.name}. Use it for any question about a single title. whereToWatch is absent when the title has no offers there.`,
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
  name: "get_title",
  outputSchema: toStandardJsonSchema(
    v.object({
      cast: v.array(
        v.object({
          character: v.optional(v.string()),
          id: v.number(),
          name: v.optional(v.string()),
        }),
      ),
      creators: v.optional(Names),
      directors: v.optional(Names),
      episodes: v.optional(v.number()),
      genres: Names,
      id: v.number(),
      mediaType: v.picklist(["movie", "tv"]),
      name: v.optional(v.string()),
      overview: v.optional(v.string()),
      posterPath: v.optional(v.string()),
      rating: v.optional(v.number()),
      runtimeMinutes: v.optional(v.number()),
      seasons: v.optional(v.number()),
      status: v.optional(v.string()),
      whereToWatch: v.optional(
        v.object({
          buy: Names,
          free: Names,
          freeWithAds: Names,
          rent: Names,
          stream: Names,
        }),
      ),
      year: v.optional(v.number()),
    }),
  ),
}).server(async ({ id, mediaType }) =>
  mediaType === "movie" ? await describeMovie(id) : await describeTvShow(id),
);
