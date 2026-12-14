import { Separator } from "@/components/ui/separator";
import { site } from "@/config/site";

import { Prose } from "../shared/prose";
import { PosterTileSkeleton } from "./poster-tile-skeleton";

/** Blockbusters list 100+ cast and 500+ crew; render a screenful until asked. */
export const CREDITS_PREVIEW_LIMIT = 20;

const previewTiles = Array.from(
  { length: CREDITS_PREVIEW_LIMIT },
  (_, index) => index,
);

/** The cast and crew while they load, each as tall as its first screenful. */
export const MediaCreditsSkeleton = () => (
  <div className="flex w-full flex-col gap-4">
    <Prose>
      <h2>{site.pages.media.credits.cast.title}</h2>
    </Prose>
    <ul
      aria-hidden
      className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8"
    >
      {previewTiles.map((tile) => (
        <li key={tile}>
          <PosterTileSkeleton />
        </li>
      ))}
    </ul>
    <Separator className="my-2" />
    <Prose>
      <h2>{site.pages.media.credits.crew.title}</h2>
    </Prose>
    <ul
      aria-hidden
      className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
    >
      {previewTiles.map((tile) => (
        <li key={tile}>
          <PosterTileSkeleton />
        </li>
      ))}
    </ul>
  </div>
);
