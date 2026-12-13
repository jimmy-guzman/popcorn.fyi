import { cn } from "cn";
import type { ReactNode } from "react";
import { isTruthy } from "remeda";

import { tmdbImageUrl } from "@/lib/tmdb-images";

interface MediaDetailViewProps {
  /** What a visitor can do next with the title, beside the heading on wide screens. */
  aside?: ReactNode;
  backdropPath?: null | string;
  /** The overview and the title's actions. */
  body: ReactNode;
  /** The sub-navigation and the page under it. */
  children: ReactNode;
  /** The name and the facts that identify the title. */
  heading: ReactNode;
  /** The ratings and tags under the heading. A phone runs them the full width under the poster. */
  meta: ReactNode;
  poster?: { alt: string; path: string };
}

/**
 * The frame of a detail page. Source order is poster, heading, meta, aside,
 * body, which is also the reading order on a phone; wide screens move the
 * aside to a third column.
 */
export const MediaDetailView = ({
  aside,
  backdropPath,
  body,
  children,
  heading,
  meta,
  poster,
}: MediaDetailViewProps) => {
  const hasBackdrop = isTruthy(backdropPath);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col">
        {hasBackdrop ? (
          // A phone keeps a short strip so the title stays on the first screen. A tablet shows the whole frame, up to half the screen, behind the header.
          <div className="relative -mx-4 h-40 overflow-hidden bg-muted sm:mx-0 sm:rounded-lg sm:max-xl:aspect-video sm:max-xl:h-auto sm:max-xl:max-h-[50svh] xl:h-72">
            <img
              alt=""
              className="size-full object-cover object-[center_25%] sm:max-xl:object-center"
              fetchPriority="high"
              src={tmdbImageUrl(backdropPath, "w1280")}
            />
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background to-transparent sm:max-xl:h-3/4 sm:max-xl:from-15% sm:max-xl:via-background/75 sm:max-xl:via-50%"
            />
          </div>
        ) : null}
        <div
          className={cn(
            "relative grid grid-cols-[6rem_1fr] gap-x-4 sm:px-6 md:grid-cols-[11rem_1fr] md:gap-x-8 xl:px-10",
            hasBackdrop && "sm:-mt-28 md:-mt-40 xl:mt-0",
            poster
              ? "[grid-template-areas:'poster_head'_'meta_meta'_'aside_aside'_'body_body'] md:grid-rows-[auto_1fr_auto_auto] md:[grid-template-areas:'poster_head'_'poster_meta'_'aside_aside'_'body_body']"
              : "[grid-template-areas:'head_head'_'meta_meta'_'aside_aside'_'body_body']",
            isTruthy(aside) &&
              "lg:grid-cols-[11rem_1fr_17rem] lg:grid-rows-[auto_auto_1fr] xl:grid-cols-[13rem_1fr_19rem]",
            isTruthy(aside) &&
              (poster
                ? "lg:[grid-template-areas:'poster_head_aside'_'poster_meta_aside'_'poster_body_aside']"
                : "lg:[grid-template-areas:'head_head_aside'_'meta_meta_aside'_'body_body_aside']"),
          )}
        >
          {poster ? (
            <div
              className={cn(
                "relative self-start overflow-hidden rounded-md bg-muted shadow-lg [grid-area:poster]",
                hasBackdrop ? "-mt-10 sm:mt-0 xl:-mt-28" : "mt-0",
              )}
            >
              <img
                alt={poster.alt}
                className="aspect-2/3 w-full object-cover"
                src={tmdbImageUrl(poster.path, "w500")}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-foreground/10 ring-inset"
              />
            </div>
          ) : null}
          <div
            className={cn(
              "flex min-w-0 flex-col gap-3 [grid-area:head]",
              hasBackdrop && "pt-4 sm:pt-10 md:pt-24 xl:pt-6",
            )}
          >
            {heading}
          </div>
          {/* Rows are spaced by margins, not a row gap, so a page without an aside leaves no empty row's worth of space. Beside the poster, meta joins the heading's block at its 12px gap. */}
          <div className="mt-6 flex min-w-0 flex-col gap-3 [grid-area:meta] md:mt-3">
            {meta}
          </div>
          {isTruthy(aside) ? (
            <div
              className={cn(
                "mt-6 min-w-0 [grid-area:aside] lg:mt-0",
                hasBackdrop && "lg:pt-6",
              )}
            >
              {aside}
            </div>
          ) : null}
          <div className="mt-6 flex min-w-0 flex-col gap-5 [grid-area:body]">
            {body}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-8 sm:px-6 xl:px-10">{children}</div>
    </div>
  );
};
