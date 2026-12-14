import { Skeleton } from "@/components/ui/skeleton";

// Two rows at the widest column count: three for wide images, five for posters.
const wideTiles = Array.from({ length: 6 }, (_, index) => index);
const posterTiles = Array.from({ length: 10 }, (_, index) => index);

/** `MediaImageGrid` while its images load. */
export const MediaImageGridSkeleton = ({
  aspect,
}: {
  aspect: "poster" | "wide";
}) =>
  aspect === "wide" ? (
    <ul
      aria-hidden
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {wideTiles.map((tile) => (
        <li key={tile}>
          <Skeleton className="aspect-video w-full" />
        </li>
      ))}
    </ul>
  ) : (
    <ul
      aria-hidden
      className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5"
    >
      {posterTiles.map((tile) => (
        <li key={tile}>
          <Skeleton className="aspect-2/3 w-full" />
        </li>
      ))}
    </ul>
  );
