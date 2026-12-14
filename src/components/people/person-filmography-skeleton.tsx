import { Skeleton } from "@/components/ui/skeleton";

const chipSlots = Array.from({ length: 4 }, (_, index) => index);

// Twelve rows fill a tall screen under the filters.
const rowSlots = Array.from({ length: 12 }, (_, index) => index);

/** The department chips, the filters, and the list while the credits load. */
export const PersonFilmographySkeleton = () => (
  <div aria-hidden className="flex flex-col gap-4">
    <div className="flex flex-wrap gap-1">
      {chipSlots.map((slot) => (
        <Skeleton className="h-7 w-24" key={slot} />
      ))}
    </div>
    <Skeleton className="h-8 w-full sm:w-64" />
    <ol className="flex flex-col divide-y border-y">
      {rowSlots.map((slot) => (
        <li className="flex items-center gap-2 py-0.5" key={slot}>
          <Skeleton className="h-4 w-10" />
          <div className="flex flex-1 items-center gap-2.5 px-3 py-2.5">
            <Skeleton className="h-12 w-8" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </li>
      ))}
    </ol>
  </div>
);
