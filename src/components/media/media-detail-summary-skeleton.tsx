import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";

/** `MediaDetailSummary` while its title or person loads. */
export const MediaDetailSummarySkeleton = ({
  children,
}: {
  /** The sub-navigation and the page under it. */
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-6 sm:px-6 xl:px-10">
    <div className="flex items-center gap-4">
      <Skeleton className="aspect-2/3 w-12 shrink-0" />
      <div className="flex min-w-0 flex-col gap-1">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-5 w-32" />
      </div>
    </div>
    {children}
  </div>
);
