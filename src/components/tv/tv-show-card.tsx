import { Link } from "@tanstack/react-router";
import { isFuture, parseISO } from "date-fns";
import { isTruthy } from "remeda";

import { buttonVariants } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { year } from "@/lib/date";

import { MediaPreview } from "../media/media-preview";
import { MediaRating } from "../media/media-rating";
import { PosterFrame } from "../media/poster-frame";

interface TVShowCardProps {
  /** Names the type in a list that mixes movies, TV shows, and people. */
  kind?: string;
  tvShow: {
    backdrop_path?: string;
    first_air_date?: string;
    id: number;
    name?: string;
    original_language?: string;
    original_name?: string;
    overview?: string;
    poster_path?: string;
    vote_average?: number;
    vote_count?: number;
  };
}

export const TVShowCard = ({ kind, tvShow }: TVShowCardProps) => {
  const name =
    [tvShow.name, tvShow.original_name]
      .map((value) => value?.trim())
      .find(isTruthy) ?? "Untitled TV show";

  return (
    <HoverCard>
      <HoverCardTrigger render={<div />}>
        <Link
          aria-label={name}
          className="group flex flex-col gap-2 outline-none"
          params={{ id: tvShow.id }}
          to="/tv-shows/$id"
        >
          <PosterFrame alt={name} path={tvShow.poster_path} />
          <div className="flex flex-col gap-0.5 text-sm">
            <span className="line-clamp-2 font-medium text-pretty">{name}</span>
            <span className="text-muted-foreground tabular-nums">
              {isTruthy(kind) ? `${kind} · ` : null}
              {isTruthy(tvShow.first_air_date)
                ? year(tvShow.first_air_date)
                : "N/A"}{" "}
              ·{" "}
              <MediaRating
                average={tvShow.vote_average}
                count={tvShow.vote_count}
              />
            </span>
          </div>
        </Link>
      </HoverCardTrigger>
      {/* The preview needs its full width beside a tile. A narrow window has no such room, so it stays closed there. */}
      <HoverCardContent
        align="start"
        className="w-96 max-sm:hidden"
        side="right"
      >
        <MediaPreview
          action={
            <Link
              className={buttonVariants({ size: "sm", variant: "outline" })}
              params={{ id: tvShow.id }}
              to="/tv-shows/$id"
            >
              View details
            </Link>
          }
          backdropPath={tvShow.backdrop_path}
          dateLabel={
            isTruthy(tvShow.first_air_date) &&
            isFuture(parseISO(tvShow.first_air_date))
              ? "First airs"
              : "First aired"
          }
          originalLanguage={tvShow.original_language}
          originalTitle={tvShow.original_name}
          overview={tvShow.overview}
          posterPath={tvShow.poster_path}
          releaseDate={tvShow.first_air_date}
          title={name}
          voteCount={tvShow.vote_count}
        />
      </HoverCardContent>
    </HoverCard>
  );
};
