import { Skeleton } from "@/components/ui/skeleton";

/** Stands in for a 2:3 tile with two lines under it, like a movie, TV show, or person card. */
export const PosterTileSkeleton = () => (
  <div className="flex flex-col gap-2">
    <Skeleton className="aspect-2/3 w-full" />
    <div className="flex flex-col gap-1 py-0.5">
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  </div>
);
