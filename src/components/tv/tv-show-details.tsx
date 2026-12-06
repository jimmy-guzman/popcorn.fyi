import { Link, Outlet } from "@tanstack/react-router";
import { cn } from "cn";
import { TvMinimalPlayIcon } from "lucide-react";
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
import { tvRatingsOptions } from "@/data/ratings";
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
import { TVShowExternalLinks } from "./external-links";
import { TvShowDetailsTabs } from "./tv-show-details-tabs";

interface TVShowDetailsProps {
  tvShow: {
    backdrop_path?: string;
    genres?: { id?: number; name?: string }[];
    id?: number;
    name?: string;
    overview?: string;
    poster_path?: string;
    status?: string;
    tagline?: string;
    vote_average?: number;
    vote_count?: number;
  };
}

export const TVShowDetails = ({ tvShow }: TVShowDetailsProps) => {
  const genres = orEmpty(tvShow.genres).filter(hasId);

  const card = (
    <Card
      className={cn(
        "min-w-0 flex-1",
        !isTruthy(tvShow.poster_path) && "md:col-span-2",
      )}
    >
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <MediaRating
              average={tvShow.vote_average}
              count={tvShow.vote_count}
            />
            {isTruthy(tvShow.id) ? (
              <ExternalRatings options={tvRatingsOptions(tvShow.id)} />
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <MediaStatus status={tvShow.status} />
            <MediaGenres genres={genres} media="tv-shows" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Prose size="lg">
          <h1>{tvShow.name}</h1>
          {isTruthy(tvShow.tagline) ? <p>{quote(tvShow.tagline)}</p> : null}
          <p>{tvShow.overview}</p>
        </Prose>
      </CardContent>
      <CardFooter>
        <div className="flex w-full flex-wrap gap-2">
          {isTruthy(tvShow.id) ? (
            <Link
              className={buttonVariants({ variant: "outline" })}
              params={{ id: tvShow.id }}
              to="/tv-shows/$id/trailer"
            >
              Trailer <TvMinimalPlayIcon data-icon="inline-end" />
            </Link>
          ) : null}
          {isTruthy(tvShow.id) ? (
            <Suspense fallback={<ExternalLinksSkeleton />}>
              <TVShowExternalLinks id={tvShow.id} />
            </Suspense>
          ) : null}
          {isTruthy(tvShow.name) ? (
            <ShareButton title={tvShow.name} url={`/tv-shows/${tvShow.id}`} />
          ) : null}
        </div>
      </CardFooter>
    </Card>
  );

  return (
    <div className="flex min-h-screen flex-col gap-0">
      <MediaDetailViewBackdrop backdropPath={tvShow.backdrop_path} />
      <MediaDetailViewRoot>
        <MediaDetailViewHero
          className={
            isTruthy(tvShow.backdrop_path)
              ? "md:-mt-32 xl:-mt-40"
              : "md:mt-8 xl:mt-12"
          }
        >
          {isTruthy(tvShow.poster_path) ? (
            <MediaDetailViewPoster overlap={Boolean(tvShow.backdrop_path)}>
              <img
                alt={tvShow.name ?? ""}
                className="size-full rounded-none object-cover shadow-2xl"
                src={tmdbImageUrl(tvShow.poster_path, "w500")}
              />
            </MediaDetailViewPoster>
          ) : null}
          {card}
        </MediaDetailViewHero>
        <MediaDetailViewContent className="flex flex-col gap-8">
          {isTruthy(tvShow.id) ? <TvShowDetailsTabs id={tvShow.id} /> : null}
          <Outlet />
        </MediaDetailViewContent>
      </MediaDetailViewRoot>
    </div>
  );
};
