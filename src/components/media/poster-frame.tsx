import { isTruthy } from "remeda";

import { tmdbImageUrl } from "@/lib/tmdb-images";

import { CardImageFallback } from "./card-image-fallback";

interface PosterFrameProps {
  alt: string;
  path?: null | string;
}

/**
 * The 2:3 image of a tile. It reads hover and focus from the closest `group`,
 * which is the link the tile sits in.
 */
export const PosterFrame = ({ alt, path }: PosterFrameProps) => (
  <div className="relative overflow-hidden rounded-md bg-muted outline-offset-2 outline-ring group-focus-visible:outline-2">
    {isTruthy(path) ? (
      <img
        alt={alt}
        className="aspect-2/3 w-full object-cover"
        decoding="async"
        loading="lazy"
        src={tmdbImageUrl(path, "w500")}
      />
    ) : (
      <CardImageFallback />
    )}
    {/* An inset edge keeps a dark poster from bleeding into a dark page. */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-foreground/10 transition-shadow duration-150 ring-inset group-hover:ring-foreground/40"
    />
  </div>
);
