import { useChildMatches } from "@tanstack/react-router";

import { Skeleton } from "@/components/ui/skeleton";

import { MediaDetailSummarySkeleton } from "../media/media-detail-summary-skeleton";
import { MediaDetailViewSkeleton } from "../media/media-detail-view-skeleton";
import { ChildRoutePending } from "../shared/child-route-pending";
import { TvShowDetailsTabs } from "./tv-show-details-tabs";

/** The overview and the trailer dialog over it show the whole header. Every other page under a TV show leads with its own content. */
const overviewRouteId = "/_layout/tv-shows/$id/_overview";

export const useIsSubPage = () =>
  useChildMatches({
    select: (matches) =>
      matches.some((match) => !match.routeId.startsWith(overviewRouteId)),
  });

/** The frame while the details load, in the shape of the page under it. */
export const TvShowDetailsPending = ({ id }: { id: number }) => {
  const isSubPage = useIsSubPage();

  const page = (
    <>
      <TvShowDetailsTabs id={id} />
      <ChildRoutePending />
    </>
  );

  return isSubPage ? (
    <MediaDetailSummarySkeleton>{page}</MediaDetailSummarySkeleton>
  ) : (
    <MediaDetailViewSkeleton
      aside={<Skeleton className="h-32 w-full" />}
      body={
        <>
          {/* Each line is as tall as a line of text, 24px, so the tabs land where they will be. */}
          <div className="flex max-w-prose flex-col gap-2">
            <Skeleton className="my-1 h-4 w-1/3" />
            <div className="flex flex-col">
              <Skeleton className="my-1 h-4 w-full" />
              <Skeleton className="my-1 h-4 w-full" />
              <Skeleton className="my-1 h-4 w-2/3" />
            </div>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-20" />
          </div>
        </>
      }
      hasBackdrop
    >
      {page}
    </MediaDetailViewSkeleton>
  );
};
