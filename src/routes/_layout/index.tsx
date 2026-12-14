import { noop, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { cn } from "cn";
import { ArrowRightIcon } from "lucide-react";
import { isTruthy, take } from "remeda";

import { MediaFeature } from "@/components/media/media-feature";
import { MediaGenres } from "@/components/media/media-genres";
import { MediaShelf } from "@/components/media/media-shelf";
import { MediaShelfSkeleton } from "@/components/media/media-shelf-skeleton";
import { MovieCard } from "@/components/movie/movie-card";
import { PersonCard } from "@/components/people/person-card";
import { TVShowCard } from "@/components/tv/tv-show-card";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { site } from "@/config/site";
import { movieLogoOptions } from "@/data/movie/details.logo";
import { movieGenresOptions } from "@/data/movie/genres.list";
import { moviesNowPlayingOptions } from "@/data/movie/now-playing.list";
import { trendingMoviesOptions } from "@/data/movie/trending.list";
import { trendingPeopleOptions } from "@/data/people/trending.list";
import { trendingAllOptions } from "@/data/trending.list";
import { tvLogoOptions } from "@/data/tv/details.logo";
import { tvGenresOptions } from "@/data/tv/genres.list";
import { tvOnTheAirOptions } from "@/data/tv/on-the-air.list";
import { trendingTVOptions } from "@/data/tv/trending.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

const FEATURE_GENRE_LIMIT = 3;
const FIRST_PAGE = { page: 1 };

const viewAllClassName = cn(
  buttonVariants({ size: "sm", variant: "ghost" }),
  "touch-target",
);

interface Trending {
  backdrop_path?: string;
  genre_ids?: number[];
  id: number;
  media_type?: string;
  name?: string;
  overview?: string;
  title?: string;
}

/** A person has no backdrop or overview to feature, so the lead is a title. */
const findFeaturedTitle = (trending: Trending[]) =>
  trending.find(
    (item) => item.media_type === "movie" || item.media_type === "tv",
  );

const namedGenres = (
  genreIds: number[] | undefined,
  genres: { id?: number; name?: string }[],
) =>
  take(
    orEmpty(genreIds).flatMap((genreId) => {
      const genre = genres.find((candidate) => candidate.id === genreId);

      return isTruthy(genre?.id) ? [{ id: genre.id, name: genre.name }] : [];
    }),
    FEATURE_GENRE_LIMIT,
  );

interface FeaturedTitleProps {
  featured: Trending;
}

const FeaturedTitle = ({ featured }: FeaturedTitleProps) => {
  const isMovie = featured.media_type === "movie";
  const { data: movieGenres } = useSuspenseQuery(movieGenresOptions());
  const { data: tvGenres } = useSuspenseQuery(tvGenresOptions());

  // The lettering is decoration, so the page renders without it when the lookup fails.
  const { data: images } = useQuery(
    isMovie ? movieLogoOptions(featured.id) : tvLogoOptions(featured.id),
  );

  return (
    <MediaFeature
      action={
        <Link
          className={cn(buttonVariants(), "touch-target pointer-coarse:mt-1")}
          params={{ id: featured.id }}
          to={isMovie ? "/movies/$id" : "/tv-shows/$id"}
        >
          View details <ArrowRightIcon data-icon="inline-end" />
        </Link>
      }
      backdropPath={featured.backdrop_path}
      eyebrow={`Trending today · ${isMovie ? "Movie" : "TV show"}`}
      genres={
        <div className="flex flex-wrap gap-2 pointer-coarse:gap-3">
          <MediaGenres
            genres={namedGenres(
              featured.genre_ids,
              isMovie ? movieGenres : tvGenres,
            )}
            media={isMovie ? "movies" : "tv-shows"}
          />
        </div>
      }
      logoPath={images?.logo?.filePath}
      overview={featured.overview}
      title={featured.title ?? featured.name ?? "Untitled"}
    />
  );
};

const RoutePending = () => (
  <div className="flex flex-col gap-10">
    <div className="grid items-center gap-6 md:grid-cols-[3fr_2fr] md:gap-10">
      <Skeleton className="aspect-video w-full" />
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-3/4 lg:h-10" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <Skeleton className="h-8 w-32" />
      </div>
    </div>
    <MediaShelfSkeleton title="Trending movies" />
    <MediaShelfSkeleton title="Trending TV shows" />
  </div>
);

const Home = () => {
  const { data: trending } = useSuspenseQuery(trendingAllOptions());
  const { data: movies } = useSuspenseQuery(trendingMoviesOptions());
  const { data: tvShows } = useSuspenseQuery(trendingTVOptions());

  const { data: nowPlaying } = useSuspenseQuery(
    moviesNowPlayingOptions(FIRST_PAGE),
  );

  const { data: onTheAir } = useSuspenseQuery(tvOnTheAirOptions(FIRST_PAGE));
  const { data: people } = useSuspenseQuery(trendingPeopleOptions());
  const featured = findFeaturedTitle(trending.filter(hasId));

  return (
    <div className="flex flex-col gap-10">
      {featured ? (
        <FeaturedTitle featured={featured} />
      ) : (
        <h1 className="sr-only">{site.title}</h1>
      )}
      <MediaShelf
        action={
          <Link
            aria-label="View all trending movies"
            className={viewAllClassName}
            to="/trending/movies"
          >
            View all
          </Link>
        }
        title="Trending movies"
      >
        {orEmpty(movies.results)
          .filter(hasId)
          .map((movie) => (
            <li key={movie.id}>
              <MovieCard movie={movie} />
            </li>
          ))}
      </MediaShelf>
      <MediaShelf
        action={
          <Link
            aria-label="View all trending TV shows"
            className={viewAllClassName}
            to="/trending/tv-shows"
          >
            View all
          </Link>
        }
        title="Trending TV shows"
      >
        {orEmpty(tvShows.results)
          .filter(hasId)
          .map((tvShow) => (
            <li key={tvShow.id}>
              <TVShowCard tvShow={tvShow} />
            </li>
          ))}
      </MediaShelf>
      <MediaShelf
        action={
          <Link
            aria-label="View all movies now playing"
            className={viewAllClassName}
            to="/movies/now-playing"
          >
            View all
          </Link>
        }
        title="Now playing in theaters"
      >
        {orEmpty(nowPlaying.results)
          .filter(hasId)
          .map((movie) => (
            <li key={movie.id}>
              <MovieCard movie={movie} />
            </li>
          ))}
      </MediaShelf>
      <MediaShelf
        action={
          <Link
            aria-label="View all TV shows on the air"
            className={viewAllClassName}
            to="/tv-shows/on-the-air"
          >
            View all
          </Link>
        }
        title="On the air this week"
      >
        {orEmpty(onTheAir.results)
          .filter(hasId)
          .map((tvShow) => (
            <li key={tvShow.id}>
              <TVShowCard tvShow={tvShow} />
            </li>
          ))}
      </MediaShelf>
      <MediaShelf
        action={
          <Link
            aria-label="View all trending people"
            className={viewAllClassName}
            to="/trending/people"
          >
            View all
          </Link>
        }
        title="Trending people"
      >
        {orEmpty(people.results)
          .filter(hasId)
          .map((person) => (
            <li key={person.id}>
              <PersonCard person={person} />
            </li>
          ))}
      </MediaShelf>
    </div>
  );
};

export const Route = createFileRoute("/_layout/")({
  component: Home,
  pendingComponent: RoutePending,
  loader: async ({ context }) => {
    const { queryClient } = context;

    const prefetchFeaturedLogo = async () => {
      const trending = await queryClient.query({
        ...trendingAllOptions(),
        staleTime: "static",
      });

      const featured = findFeaturedTitle(trending.filter(hasId));

      if (featured?.media_type === "movie") {
        await queryClient
          .query({ ...movieLogoOptions(featured.id), staleTime: "static" })
          .catch(noop);
      }

      if (featured?.media_type === "tv") {
        await queryClient
          .query({ ...tvLogoOptions(featured.id), staleTime: "static" })
          .catch(noop);
      }
    };

    await Promise.all([
      prefetchFeaturedLogo(),
      queryClient.query({ ...movieGenresOptions(), staleTime: "static" }),
      queryClient.query({ ...tvGenresOptions(), staleTime: "static" }),
      queryClient.query({ ...trendingMoviesOptions(), staleTime: "static" }),
      queryClient.query({ ...trendingTVOptions(), staleTime: "static" }),
      queryClient.query({
        ...moviesNowPlayingOptions(FIRST_PAGE),
        staleTime: "static",
      }),
      queryClient.query({
        ...tvOnTheAirOptions(FIRST_PAGE),
        staleTime: "static",
      }),
      queryClient.query({ ...trendingPeopleOptions(), staleTime: "static" }),
    ]);
  },
});
