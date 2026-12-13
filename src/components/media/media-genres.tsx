import { Link } from "@tanstack/react-router";
import { cn } from "cn";

import { badgeVariants } from "@/components/ui/badge";

interface MediaGenresProps {
  /** List of genres with their IDs and optional names */
  genres: { id: number; name?: string }[];
  /** Type of media: "movies" or "tv-shows" */
  media: "movies" | "tv-shows";
}

/**
 * Renders a list of genre badges as links to the respective discover pages.
 *
 * @param props - Component props
 *
 * @param [props.genres] - List of genres
 *
 * @param props.media - The type of media (movies or TV shows)
 *
 * @returns A list of badges linking to genre-specific discover pages
 */
export const MediaGenres = ({ genres, media }: MediaGenresProps) =>
  genres.map((genre) => (
    <Link
      className={cn(
        badgeVariants({ variant: "secondary" }),
        // A badge clips what overflows it, which would clip the tap area too.
        // On touch a chip is sized to be tapped, and 12px apart its 44px tap area never overlaps the next row's.
        "touch-target overflow-visible pointer-coarse:h-8 pointer-coarse:px-3 pointer-coarse:text-sm",
      )}
      key={genre.id}
      search={{ with_genres: genre.id.toString() }}
      to={`/${media}/discover`}
    >
      {genre.name ?? "Unknown"}
    </Link>
  ));
