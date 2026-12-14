import { useChildMatches } from "@tanstack/react-router";

import { Skeleton } from "@/components/ui/skeleton";

import { MediaDetailSummarySkeleton } from "../media/media-detail-summary-skeleton";
import { MediaDetailViewSkeleton } from "../media/media-detail-view-skeleton";
import { ChildRoutePending } from "../shared/child-route-pending";
import { PersonDetailsTabs } from "./person-details-tabs";

const biographyLines = Array.from({ length: 6 }, (_, index) => index);

export const usePersonTab = () =>
  useChildMatches({
    select: (matches) => {
      const route = matches.at(-1)?.routeId;

      if (route === "/_layout/people/$id/credits") {
        return "credits";
      }

      if (route === "/_layout/people/$id/images") {
        return "images";
      }

      return route === "/_layout/people/$id/" ? "known-for" : null;
    },
  });

/** The frame while the person loads, in the shape of the page under it. */
export const PersonDetailsPending = ({ id }: { id: number }) => {
  const tab = usePersonTab();

  const page = (
    <>
      <PersonDetailsTabs id={id} value={tab} />
      <ChildRoutePending />
    </>
  );

  return tab === "credits" || tab === "images" ? (
    <MediaDetailSummarySkeleton>{page}</MediaDetailSummarySkeleton>
  ) : (
    <MediaDetailViewSkeleton
      body={
        <>
          {/* The biography folds to six lines of 24px text under a button that unfolds it. */}
          <div className="flex max-w-prose flex-col items-start gap-3">
            <div className="flex w-full flex-col">
              {biographyLines.map((line) => (
                <Skeleton className="my-1 h-4 w-full last:w-2/3" key={line} />
              ))}
            </div>
            <Skeleton className="h-7 w-36" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-20" />
          </div>
        </>
      }
      hasBackdrop={false}
    >
      {page}
    </MediaDetailViewSkeleton>
  );
};
