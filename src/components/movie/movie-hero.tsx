import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { isTruthy } from "remeda";

import { buttonVariants } from "@/components/ui/button";
import { tmdbImageUrl } from "@/lib/tmdb-images";

import { MediaBackdropStrip } from "../media/media-backdrop-strip";
import { MediaGenres } from "../media/media-genres";
import { MediaType } from "../media/media-type";
import { TrendingBadge } from "../media/trending-badge";

interface MovieHeroProps {
  genres?: { id: number; name?: string }[];
  isTrending?: boolean;
  logo?: { filePath?: string };
  movie: {
    backdrop_path?: string;
    id: number;
    media_type?: string;
    overview?: string;
    title?: string;
  };
}

export const MovieHero = ({
  genres,
  isTrending,
  logo,
  movie,
}: MovieHeroProps) => (
  <MediaBackdropStrip backdropPath={movie.backdrop_path}>
    <div className="flex w-full justify-end gap-2">
      {isTrending === true && <TrendingBadge />}
      <MediaType mediaType={movie.media_type} />
    </div>
    {isTruthy(logo?.filePath) ? (
      <h1 className="flex h-24 items-center lg:h-32">
        <img
          alt=""
          aria-hidden
          className="max-h-full w-auto object-contain drop-shadow-lg"
          src={tmdbImageUrl(logo.filePath, "w500")}
        />
        <span className="sr-only">{movie.title}</span>
      </h1>
    ) : (
      <h1 className="text-4xl text-pretty wrap-break-word sm:text-5xl lg:text-7xl">
        {movie.title}
      </h1>
    )}
    <p className="line-clamp-3 max-w-2xl">{movie.overview}</p>
    {genres && genres.length > 0 ? (
      <div className="flex flex-wrap justify-center gap-2">
        <MediaGenres genres={genres} media="movies" />
      </div>
    ) : null}
    <Link
      className={buttonVariants()}
      params={{ id: movie.id }}
      to="/movies/$id"
    >
      Details <ArrowRightIcon data-icon="inline-end" />
    </Link>
  </MediaBackdropStrip>
);
