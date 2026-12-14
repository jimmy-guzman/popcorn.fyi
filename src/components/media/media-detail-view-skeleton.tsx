import { cn } from "cn";
import type { ReactNode } from "react";
import { isTruthy } from "remeda";

import { Skeleton } from "@/components/ui/skeleton";

interface MediaDetailViewSkeletonProps {
  /** The placeholder for the third column on wide screens. */
  aside?: ReactNode;
  /** The placeholder for the overview and the actions. */
  body: ReactNode;
  /** The sub-navigation and the page under it. */
  children: ReactNode;
  /** Whether the page leads with a backdrop. A title has one, and a person never does. */
  hasBackdrop: boolean;
}

/**
 * `MediaDetailView` with a poster while its title or person loads. The grid copies the frame's, so the page does not move when the
 * details arrive.
 */
export const MediaDetailViewSkeleton = ({
  aside,
  body,
  children,
  hasBackdrop,
}: MediaDetailViewSkeletonProps) => (
  <div className="flex flex-col gap-10">
    <div className="flex flex-col">
      {hasBackdrop ? (
        <div className="relative -mx-4 h-40 sm:mx-0 sm:max-xl:aspect-video sm:max-xl:h-auto sm:max-xl:max-h-[50svh] xl:h-72">
          <Skeleton className="size-full" />
          {/* The fade keeps the poster's placeholder apart from the backdrop's where they overlap. */}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background to-transparent sm:max-xl:h-3/4 sm:max-xl:from-15% sm:max-xl:via-background/75 sm:max-xl:via-50%"
          />
        </div>
      ) : null}
      <div
        className={cn(
          "relative grid grid-cols-[6rem_1fr] gap-x-4 [grid-template-areas:'poster_head'_'meta_meta'_'aside_aside'_'body_body'] sm:px-6 md:grid-cols-[11rem_1fr] md:grid-rows-[auto_1fr_auto_auto] md:gap-x-8 md:[grid-template-areas:'poster_head'_'poster_meta'_'aside_aside'_'body_body'] xl:px-10",
          hasBackdrop && "sm:-mt-28 md:-mt-40 xl:mt-0",
          isTruthy(aside) &&
            "lg:grid-cols-[11rem_1fr_17rem] lg:grid-rows-[auto_auto_1fr] lg:[grid-template-areas:'poster_head_aside'_'poster_meta_aside'_'poster_body_aside'] xl:grid-cols-[13rem_1fr_19rem]",
        )}
      >
        <Skeleton
          className={cn(
            "aspect-2/3 w-full self-start [grid-area:poster]",
            hasBackdrop && "-mt-10 sm:mt-0 xl:-mt-28",
          )}
        />
        <div
          className={cn(
            "flex min-w-0 flex-col gap-3 [grid-area:head]",
            hasBackdrop && "pt-4 sm:pt-10 md:pt-24 xl:pt-6",
          )}
        >
          <Skeleton className="h-9 w-3/4 lg:h-10" />
          <Skeleton className="h-5 w-40" />
        </div>
        <div className="mt-6 flex min-w-0 flex-col gap-3 [grid-area:meta] md:mt-3">
          <Skeleton className="h-5 w-48" />
          <div className="flex gap-2">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-20" />
          </div>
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
