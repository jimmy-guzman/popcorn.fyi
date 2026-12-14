import { PosterTileSkeleton } from "../media/poster-tile-skeleton";
import { ListContent } from "./list-content";

// A TMDB page holds 20 results, so the placeholder grid is as tall as the page it stands in for.
const tiles = Array.from({ length: 20 }, (_, index) => index);

/** The `ListContent` grid of tiles while its list loads. */
export const ListContentSkeleton = () => (
  <ListContent aria-hidden>
    {tiles.map((tile) => (
      <li key={tile}>
        <PosterTileSkeleton />
      </li>
    ))}
  </ListContent>
);
