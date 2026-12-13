import { Link, Outlet, useChildMatches } from "@tanstack/react-router";
import { cn } from "cn";
import { LayersIcon, PlayIcon } from "lucide-react";
import { isTruthy } from "remeda";

import { buttonVariants } from "@/components/ui/button";
import { movieExternalOptions } from "@/data/movie/details.external";
import { movieProvidersOptions } from "@/data/movie/details.providers";
import { movieRatingsOptions } from "@/data/ratings";
import { orEmpty } from "@/lib/array";
import { year } from "@/lib/date";
import { hasId } from "@/lib/predicates";
import { time } from "@/lib/time";

import { ExternalRatings } from "../media/external-ratings";
import { MediaDetailSummary } from "../media/media-detail-summary";
import { MediaDetailView } from "../media/media-detail-view";
import { MediaGenres } from "../media/media-genres";
import { MediaRating } from "../media/media-rating";
import { MediaStatus } from "../media/media-status";
import { WatchProviders } from "../media/watch-providers";
import { ExternalLinks } from "../shared/external-links";
import { ShareButton } from "../shared/share-button";
import { MovieDetailsTabs } from "./movie-details-tabs";

const ONE_MINUTE_MS = 60_000;

/** The overview and the trailer dialog over it show the whole header. Every other page under a movie leads with its own content. */
const overviewRouteId = "/_layout/movies/$id/_overview";

interface MovieDetailsProps {
  movie: {
    backdrop_path?: string;
    belongs_to_collection?: { id?: number; name?: string };
    genres?: { id?: number; name?: string }[];
    id?: number;
    original_title?: string;
    overview?: string;
    poster_path?: string;
    release_date?: string;
    runtime?: number;
    status?: string;
    tagline?: string;
    title?: string;
    vote_average?: number;
    vote_count?: number;
  };
}

export const MovieDetails = ({ movie }: MovieDetailsProps) => {
  const genres = orEmpty(movie.genres).filter(hasId);

  const facts = [
    isTruthy(movie.release_date) ? year(movie.release_date) : undefined,
    isTruthy(movie.runtime) ? time(movie.runtime * ONE_MINUTE_MS) : undefined,
  ].filter(isTruthy);

  const poster = isTruthy(movie.poster_path)
    ? {
        alt: movie.title ?? movie.original_title ?? "Movie poster",
        path: movie.poster_path,
      }
    : undefined;

  const isSubPage = useChildMatches({
    select: (matches) =>
      matches.some((match) => !match.routeId.startsWith(overviewRouteId)),
  });

  if (isSubPage) {
    return (
      <MediaDetailSummary
        facts={facts.length > 0 ? facts.join(" · ") : undefined}
        poster={poster}
        title={movie.title}
      >
        {isTruthy(movie.id) ? <MovieDetailsTabs id={movie.id} /> : null}
        <Outlet />
      </MediaDetailSummary>
    );
  }

  return (
    <MediaDetailView
      aside={
        isTruthy(movie.id) ? (
          <WatchProviders options={movieProvidersOptions(movie.id)} />
        ) : undefined
      }
      backdropPath={movie.backdrop_path}
      body={
        <>
          <div className="flex max-w-prose flex-col gap-2">
            {isTruthy(movie.tagline) ? (
              <p className="font-medium text-pretty">{movie.tagline}</p>
            ) : null}
            <p className="text-pretty text-muted-foreground">
              {movie.overview}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isTruthy(movie.id) ? (
              <Link
                className={cn(buttonVariants(), "touch-target")}
                params={{ id: movie.id }}
                to="/movies/$id/trailer"
              >
                <PlayIcon data-icon="inline-start" /> Trailer
              </Link>
            ) : null}
            {isTruthy(movie.id) ? (
              <ExternalLinks options={movieExternalOptions(movie.id)} />
            ) : null}
            {isTruthy(movie.belongs_to_collection?.id) ? (
              <Link
                className={buttonVariants({ variant: "outline" })}
                params={{ id: movie.belongs_to_collection.id }}
                to="/collections/$id"
              >
                Collection <LayersIcon data-icon="inline-end" />
              </Link>
            ) : null}
            {isTruthy(movie.title) && isTruthy(movie.id) ? (
              <ShareButton title={movie.title} url={`/movies/${movie.id}`} />
            ) : null}
          </div>
        </>
      }
      heading={
        <>
          <h1 className="text-3xl font-semibold tracking-tight text-balance lg:text-4xl">
            {movie.title}
          </h1>
          {facts.length > 0 ? (
            <p className="text-muted-foreground tabular-nums">
              {facts.join(" · ")}
            </p>
          ) : null}
        </>
      }
      meta={
        <>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <MediaRating
              average={movie.vote_average}
              count={movie.vote_count}
            />
            {isTruthy(movie.id) ? (
              <ExternalRatings options={movieRatingsOptions(movie.id)} />
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2 pointer-coarse:gap-3">
            <MediaStatus status={movie.status} />
            <MediaGenres genres={genres} media="movies" />
          </div>
        </>
      }
      poster={poster}
    >
      {isTruthy(movie.id) ? <MovieDetailsTabs id={movie.id} /> : null}
      <Outlet />
    </MediaDetailView>
  );
};
