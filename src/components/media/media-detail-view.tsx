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
  poster?: { alt: string; path: string };
}

/**
 * The frame of a detail page. Source order is poster, heading, aside, body,
 * which is also the reading order on a phone; wide screens move the aside to
 * a third column.
 */
export const MediaDetailView = ({
  aside,
  backdropPath,
  body,
  children,
  heading,
  poster,
}: MediaDetailViewProps) => {
  const hasBackdrop = isTruthy(backdropPath);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col">
        {hasBackdrop ? (
          <div className="relative -mx-4 h-40 overflow-hidden bg-muted sm:mx-0 sm:h-56 sm:rounded-lg xl:h-72">
            <img
              alt=""
              className="size-full object-cover object-[center_25%]"
              fetchPriority="high"
              src={tmdbImageUrl(backdropPath, "w1280")}
            />
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background to-transparent"
            />
          </div>
        ) : null}
        <div
          className={cn(
            "grid grid-cols-[6rem_1fr] gap-x-4 gap-y-6 sm:px-6 md:grid-cols-[11rem_1fr] md:gap-x-8 xl:px-10",
            poster
              ? "[grid-template-areas:'poster_head'_'aside_aside'_'body_body'] md:[grid-template-areas:'poster_head'_'poster_aside'_'poster_body']"
              : "[grid-template-areas:'head_head'_'aside_aside'_'body_body']",
            isTruthy(aside) &&
              "lg:grid-cols-[11rem_1fr_17rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[13rem_1fr_19rem]",
            isTruthy(aside) &&
              (poster
                ? "lg:[grid-template-areas:'poster_head_aside'_'poster_body_aside']"
                : "lg:[grid-template-areas:'head_head_aside'_'body_body_aside']"),
          )}
        >
          {poster ? (
            <div
              className={cn(
                "relative self-start overflow-hidden rounded-md bg-muted shadow-lg [grid-area:poster]",
                hasBackdrop ? "-mt-10 md:-mt-20 xl:-mt-28" : "mt-0",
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
              hasBackdrop && "pt-4 md:pt-6",
            )}
          >
            {heading}
          </div>
          {isTruthy(aside) ? (
            <div
              className={cn(
                "min-w-0 [grid-area:aside]",
                hasBackdrop && "lg:pt-6",
              )}
            >
              {aside}
            </div>
          ) : null}
          <div className="flex min-w-0 flex-col gap-5 [grid-area:body]">
            {body}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-8 sm:px-6 xl:px-10">{children}</div>
    </div>
  );
};
