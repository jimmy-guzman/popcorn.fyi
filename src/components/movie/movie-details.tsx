import { Link, Outlet } from "@tanstack/react-router";
import { cn } from "cn";
import { LayersIcon, TvMinimalPlayIcon } from "lucide-react";
import { Suspense } from "react";
import { isTruthy } from "remeda";

import { ExternalLinksSkeleton } from "@/components/shared/external-links";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { movieRatingsOptions } from "@/data/ratings";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { quote } from "@/lib/string";
import { tmdbImageUrl } from "@/lib/tmdb-images";

import { ExternalRatings } from "../media/external-ratings";
import {
  MediaDetailViewBackdrop,
  MediaDetailViewContent,
  MediaDetailViewHero,
  MediaDetailViewPoster,
  MediaDetailViewRoot,
} from "../media/media-detail-view";
import { MediaGenres } from "../media/media-genres";
import { MediaRating } from "../media/media-rating";
import { MediaStatus } from "../media/media-status";
import { Prose } from "../shared/prose";
import { ShareButton } from "../shared/share-button";
import { MovieExternalLinks } from "./external-links";
import { MovieDetailsTabs } from "./movie-details-tabs";

interface MovieDetailsProps {
  movie: {
    backdrop_path?: string;
    belongs_to_collection?: { id?: number; name?: string };
    genres?: { id?: number; name?: string }[];
    id?: number;
    original_title?: string;
    overview?: string;
    poster_path?: string;
    status?: string;
    tagline?: string;
    title?: string;
    vote_average?: number;
    vote_count?: number;
  };
}

export const MovieDetails = ({ movie }: MovieDetailsProps) => {
  const genres = orEmpty(movie.genres).filter(hasId);

  const card = (
    <Card
      className={cn(
        "min-w-0 flex-1",
        !isTruthy(movie.poster_path) && "md:col-span-2",
      )}
    >
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <MediaRating
              average={movie.vote_average}
              count={movie.vote_count}
            />
            {isTruthy(movie.id) ? (
              <ExternalRatings options={movieRatingsOptions(movie.id)} />
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <MediaStatus status={movie.status} />
            <MediaGenres genres={genres} media="movies" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Prose size="lg">
          <h1>{movie.title}</h1>
          {isTruthy(movie.tagline) ? <p>{quote(movie.tagline)}</p> : null}
          <p>{movie.overview}</p>
        </Prose>
      </CardContent>
      <CardFooter>
        <div className="flex w-full flex-wrap gap-2">
          {isTruthy(movie.id) ? (
            <Link
              className={buttonVariants({ variant: "outline" })}
              params={{ id: movie.id }}
              to="/movies/$id/trailer"
            >
              Trailer <TvMinimalPlayIcon data-icon="inline-end" />
            </Link>
          ) : null}
          {isTruthy(movie.id) ? (
            <Suspense fallback={<ExternalLinksSkeleton />}>
              <MovieExternalLinks id={movie.id} />
            </Suspense>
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
      </CardFooter>
    </Card>
  );

  return (
    <div className="flex min-h-screen flex-col gap-0">
      <MediaDetailViewBackdrop backdropPath={movie.backdrop_path} />
      <MediaDetailViewRoot>
        <MediaDetailViewHero
          className={
            isTruthy(movie.backdrop_path)
              ? "md:-mt-32 xl:-mt-40"
              : "md:mt-8 xl:mt-12"
          }
        >
          {isTruthy(movie.poster_path) ? (
            <MediaDetailViewPoster overlap={Boolean(movie.backdrop_path)}>
              <img
                alt={movie.title ?? movie.original_title ?? "Movie poster"}
                className="size-full rounded-none object-cover shadow-2xl"
                src={tmdbImageUrl(movie.poster_path, "w500")}
              />
            </MediaDetailViewPoster>
          ) : null}
          {card}
        </MediaDetailViewHero>
        <MediaDetailViewContent className="flex flex-col gap-8">
          {isTruthy(movie.id) ? <MovieDetailsTabs id={movie.id} /> : null}
          <Outlet />
        </MediaDetailViewContent>
      </MediaDetailViewRoot>
    </div>
  );
};
