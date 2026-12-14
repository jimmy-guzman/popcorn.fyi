import { MediaShelf } from "./media-shelf";
import { PosterTileSkeleton } from "./poster-tile-skeleton";

// Nine 10rem tiles overflow the widest container, 96rem, so the row runs off the edge like a loaded one.
const tiles = Array.from({ length: 9 }, (_, index) => index);

/** A shelf under its title while its tiles load. */
export const MediaShelfSkeleton = ({ title }: { title: string }) => (
  <MediaShelf title={title}>
    {tiles.map((tile) => (
      <li aria-hidden key={tile}>
        <PosterTileSkeleton />
      </li>
    ))}
  </MediaShelf>
);
