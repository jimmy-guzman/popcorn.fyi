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

interface MovieCardProps {
  /** Names the type in a list that mixes movies, TV shows, and people. */
  kind?: string;
  movie: {
    backdrop_path?: string;
    id: number;
    original_language?: string;
    original_title?: string;
    overview?: string;
    poster_path?: string;
    release_date?: string;
    title?: string;
    vote_average?: number;
    vote_count?: number;
  };
}

export const MovieCard = ({ kind, movie }: MovieCardProps) => {
  const title =
    [movie.title, movie.original_title]
      .map((value) => value?.trim())
      .find(isTruthy) ?? "Untitled movie";

  return (
    <HoverCard>
      <HoverCardTrigger render={<div />}>
        <Link
          aria-label={title}
          className="group flex flex-col gap-2 outline-none"
          params={{ id: movie.id }}
          to="/movies/$id"
        >
          <PosterFrame alt={title} path={movie.poster_path} />
          <div className="flex flex-col gap-0.5 text-sm">
            <span className="line-clamp-2 font-medium text-pretty">
              {title}
            </span>
            <span className="text-muted-foreground tabular-nums">
              {isTruthy(kind) ? `${kind} · ` : null}
              {isTruthy(movie.release_date)
                ? year(movie.release_date)
                : "N/A"}{" "}
              ·{" "}
              <MediaRating
                average={movie.vote_average}
                count={movie.vote_count}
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
              params={{ id: movie.id }}
              to="/movies/$id"
            >
              View details
            </Link>
          }
          backdropPath={movie.backdrop_path}
          dateLabel={
            isTruthy(movie.release_date) &&
            isFuture(parseISO(movie.release_date))
              ? "Releases"
              : "Released"
          }
          originalLanguage={movie.original_language}
          originalTitle={movie.original_title}
          overview={movie.overview}
          posterPath={movie.poster_path}
          releaseDate={movie.release_date}
          title={title}
          voteCount={movie.vote_count}
        />
      </HoverCardContent>
    </HoverCard>
  );
};
