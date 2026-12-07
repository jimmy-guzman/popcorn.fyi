import type { ReactNode } from "react";

import { tmdbImageUrl } from "@/lib/tmdb-images";

interface MediaDetailSummaryProps {
  /** The sub-navigation and the page under it. */
  children: ReactNode;
  /** One line that tells this title or person from another with the same name. */
  facts?: string;
  poster?: { alt: string; path: string };
  title?: string;
}

/**
 * The frame of a page under a title or a person, like its credits. It names
 * what the page belongs to in one line, so the page's own content starts at
 * the top of the screen.
 */
export const MediaDetailSummary = ({
  children,
  facts,
  poster,
  title,
}: MediaDetailSummaryProps) => (
  <div className="flex flex-col gap-6 sm:px-6 xl:px-10">
    <div className="flex items-center gap-4">
      {poster ? (
        <img
          alt={poster.alt}
          className="aspect-2/3 w-12 shrink-0 rounded-sm bg-muted object-cover"
          src={tmdbImageUrl(poster.path, "w185")}
        />
      ) : null}
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-balance">
          {title}
        </h1>
        {facts === undefined ? null : (
          <p className="text-sm text-muted-foreground tabular-nums">{facts}</p>
        )}
      </div>
    </div>
    {children}
  </div>
);
