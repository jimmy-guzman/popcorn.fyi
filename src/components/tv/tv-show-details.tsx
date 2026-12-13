import { Link, Outlet, useChildMatches } from "@tanstack/react-router";
import { cn } from "cn";
import { PlayIcon } from "lucide-react";
import { isTruthy } from "remeda";

import { buttonVariants } from "@/components/ui/button";
import { tvRatingsOptions } from "@/data/ratings";
import { tvExternalOptions } from "@/data/tv/details.external";
import { tvSeriesProvidersOptions } from "@/data/tv/details.providers";
import { orEmpty } from "@/lib/array";
import { year } from "@/lib/date";
import { hasId } from "@/lib/predicates";

import { ExternalRatings } from "../media/external-ratings";
import { MediaDetailSummary } from "../media/media-detail-summary";
import { MediaDetailView } from "../media/media-detail-view";
import { MediaGenres } from "../media/media-genres";
import { MediaRating } from "../media/media-rating";
import { MediaStatus } from "../media/media-status";
import { WatchProviders } from "../media/watch-providers";
import { ExternalLinks } from "../shared/external-links";
import { ShareButton } from "../shared/share-button";
import { TvShowDetailsTabs } from "./tv-show-details-tabs";

/** The overview and the trailer dialog over it show the whole header. Every other page under a TV show leads with its own content. */
const overviewRouteId = "/_layout/tv-shows/$id/_overview";

interface TVShowDetailsProps {
  tvShow: {
    backdrop_path?: string;
    first_air_date?: string;
    genres?: { id?: number; name?: string }[];
    id?: number;
    name?: string;
    number_of_episodes?: number;
    number_of_seasons?: number;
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

  const facts = [
    isTruthy(tvShow.first_air_date) ? year(tvShow.first_air_date) : undefined,
    isTruthy(tvShow.number_of_seasons)
      ? `${tvShow.number_of_seasons} ${tvShow.number_of_seasons === 1 ? "season" : "seasons"}`
      : undefined,
    isTruthy(tvShow.number_of_episodes)
      ? `${tvShow.number_of_episodes} ${tvShow.number_of_episodes === 1 ? "episode" : "episodes"}`
      : undefined,
  ].filter(isTruthy);

  const poster = isTruthy(tvShow.poster_path)
    ? { alt: tvShow.name ?? "TV show poster", path: tvShow.poster_path }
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
        title={tvShow.name}
      >
        {isTruthy(tvShow.id) ? <TvShowDetailsTabs id={tvShow.id} /> : null}
        <Outlet />
      </MediaDetailSummary>
    );
  }

  return (
    <MediaDetailView
      aside={
        isTruthy(tvShow.id) ? (
          <WatchProviders options={tvSeriesProvidersOptions(tvShow.id)} />
        ) : undefined
      }
      backdropPath={tvShow.backdrop_path}
      body={
        <>
          <div className="flex max-w-prose flex-col gap-2">
            {isTruthy(tvShow.tagline) ? (
              <p className="font-medium text-pretty">{tvShow.tagline}</p>
            ) : null}
            <p className="text-pretty text-muted-foreground">
              {tvShow.overview}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isTruthy(tvShow.id) ? (
              <Link
                className={cn(buttonVariants(), "touch-target")}
                params={{ id: tvShow.id }}
                to="/tv-shows/$id/trailer"
              >
                <PlayIcon data-icon="inline-start" /> Trailer
              </Link>
            ) : null}
            {isTruthy(tvShow.id) ? (
              <ExternalLinks options={tvExternalOptions(tvShow.id)} />
            ) : null}
            {isTruthy(tvShow.name) && isTruthy(tvShow.id) ? (
              <ShareButton title={tvShow.name} url={`/tv-shows/${tvShow.id}`} />
            ) : null}
          </div>
        </>
      }
      heading={
        <>
          <h1 className="text-3xl font-semibold tracking-tight text-balance lg:text-4xl">
            {tvShow.name}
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
              average={tvShow.vote_average}
              count={tvShow.vote_count}
            />
            {isTruthy(tvShow.id) ? (
              <ExternalRatings options={tvRatingsOptions(tvShow.id)} />
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2 pointer-coarse:gap-3">
            <MediaStatus status={tvShow.status} />
            <MediaGenres genres={genres} media="tv-shows" />
          </div>
        </>
      }
      poster={poster}
    >
      {isTruthy(tvShow.id) ? <TvShowDetailsTabs id={tvShow.id} /> : null}
      <Outlet />
    </MediaDetailView>
  );
};
