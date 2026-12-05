import { Link, Outlet } from "@tanstack/react-router";
import { cn } from "cn";
import { LayersIcon, TvMinimalPlayIcon } from "lucide-react";
import { Suspense } from "react";
import { isTruthy } from "remeda";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { quote } from "@/lib/string";
import { tmdbImageUrl } from "@/lib/tmdb-images";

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
import { ExternalLinks, ExternalLinksSkeleton } from "./external-links";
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
        <div className="flex flex-wrap gap-2 xl:flex-nowrap xl:justify-end">
          <MediaRating average={movie.vote_average} />
          <MediaStatus status={movie.status} />
          <MediaGenres genres={genres} media="movies" />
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
        <div className="flex w-full flex-wrap justify-center gap-2 md:justify-start">
          {isTruthy(movie.id) ? (
            <Button
              nativeButton={false}
              render={
                <Link params={{ id: movie.id }} to="/movies/$id/trailer">
                  <span className="sr-only md:not-sr-only">Trailer</span>
                  <TvMinimalPlayIcon data-icon="inline-end" />
                </Link>
              }
              variant="outline"
            />
          ) : null}
          {isTruthy(movie.id) ? (
            <Suspense fallback={<ExternalLinksSkeleton />}>
              <ExternalLinks id={movie.id} />
            </Suspense>
          ) : null}
          {isTruthy(movie.belongs_to_collection?.id) ? (
            <Button
              nativeButton={false}
              render={
                <Link
                  params={{ id: movie.belongs_to_collection.id }}
                  to="/collections/$id"
                >
                  <span className="sr-only md:not-sr-only">Collection</span>
                  <LayersIcon data-icon="inline-end" />
                </Link>
              }
              variant="outline"
            />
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
      <MediaDetailViewBackdrop
        aria-label={movie.title}
        backdropPath={movie.backdrop_path}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- CSS background-image backdrop
        role="img"
      />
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
