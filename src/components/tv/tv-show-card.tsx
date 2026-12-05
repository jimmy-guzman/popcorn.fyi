import { Link } from "@tanstack/react-router";
import { isFuture, parseISO } from "date-fns";
import { isTruthy } from "remeda";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { year } from "@/lib/date";
import { tmdbImageUrl } from "@/lib/tmdb-images";

import { CardImageFallback } from "../media/card-image-fallback";
import { MediaPreview } from "../media/media-preview";
import { MediaRating } from "../media/media-rating";
import { MediaType } from "../media/media-type";

interface TVShowCardProps {
  tvShow: {
    backdrop_path?: string;
    first_air_date?: string;
    id: number;
    media_type?: string;
    name?: string;
    original_language?: string;
    original_name?: string;
    overview?: string;
    poster_path?: string;
    vote_average?: number;
    vote_count?: number;
  };
}

export const TVShowCard = ({ tvShow }: TVShowCardProps) => (
  <HoverCard>
    <HoverCardTrigger render={<div className="h-full" />}>
      <Link
        aria-label={tvShow.name}
        className="block h-full outline-none hover:ring-2 hover:ring-foreground/20 focus-visible:ring-2 focus-visible:ring-ring"
        params={{ id: tvShow.id }}
        to="/tv-shows/$id"
      >
        <Card className="h-full" size="sm">
          {isTruthy(tvShow.poster_path) ? (
            <img
              alt={tvShow.name ?? ""}
              className="aspect-2/3 w-full shrink-0 object-cover"
              decoding="async"
              loading="lazy"
              src={tmdbImageUrl(tvShow.poster_path, "w500")}
            />
          ) : (
            <CardImageFallback />
          )}
          <CardHeader>
            <CardTitle>{tvShow.name}</CardTitle>
            <CardDescription>
              {isTruthy(tvShow.first_air_date)
                ? year(tvShow.first_air_date)
                : "N/A"}{" "}
              ·{" "}
              <MediaRating
                average={tvShow.vote_average}
                count={tvShow.vote_count}
              />
            </CardDescription>
            <CardAction>
              <MediaType mediaType={tvShow.media_type} />
            </CardAction>
          </CardHeader>
        </Card>
      </Link>
    </HoverCardTrigger>
    <HoverCardContent align="start" className="w-96" side="right">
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
        title={tvShow.name ?? "Untitled TV show"}
        voteCount={tvShow.vote_count}
      />
    </HoverCardContent>
  </HoverCard>
);
