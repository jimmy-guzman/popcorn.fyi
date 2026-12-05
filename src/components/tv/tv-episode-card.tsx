import { Link } from "@tanstack/react-router";
import { isNonNullish, isTruthy } from "remeda";

import { CardImageFallback } from "@/components/media/card-image-fallback";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { date } from "@/lib/date";
import { tmdbImageUrl } from "@/lib/tmdb-images";

interface TvEpisodeCardProps {
  episode: {
    air_date?: string;
    episode_number: number;
    name?: string;
    overview?: string;
    runtime?: number;
    still_path?: string;
    vote_average?: number;
  };
  id: number;
  season: number;
}

export const TvEpisodeCard = ({ episode, id, season }: TvEpisodeCardProps) => {
  const meta = [
    isTruthy(episode.air_date) ? date(episode.air_date) : undefined,
    isTruthy(episode.runtime) ? `${episode.runtime} min` : undefined,
  ].filter(isTruthy);

  return (
    <Link
      aria-label={episode.name}
      params={{ episode: episode.episode_number, id, season }}
      to="/tv-shows/$id/seasons/$season/episodes/$episode"
    >
      <Card className="h-full md:flex-row" size="sm">
        <div className="-mt-3 shrink-0 md:-my-3 md:w-64">
          {isTruthy(episode.still_path) ? (
            <img
              alt={episode.name ?? "Episode still"}
              className="aspect-video w-full object-cover"
              decoding="async"
              loading="lazy"
              src={tmdbImageUrl(episode.still_path, "w500")}
            />
          ) : (
            <CardImageFallback className="aspect-video" />
          )}
        </div>
        <CardContent className="flex-1">
          <div className="flex flex-col gap-2">
            <h3 className="font-heading text-base font-medium">
              <span className="tabular-nums">{episode.episode_number}.</span>{" "}
              {episode.name}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {isNonNullish(episode.vote_average) ? (
                <Badge variant="default">
                  {episode.vote_average.toFixed(1)}
                </Badge>
              ) : null}
              {meta.length > 0 ? (
                <span className="text-muted-foreground tabular-nums">
                  {meta.join(" · ")}
                </span>
              ) : null}
            </div>
            {isTruthy(episode.overview) ? (
              <p className="line-clamp-3 text-muted-foreground">
                {episode.overview}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};
