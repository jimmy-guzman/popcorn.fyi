import type { QueryKey, UseSuspenseQueryOptions } from "@tanstack/react-query";
import {
  hashKey,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { CatchBoundary, ClientOnly } from "@tanstack/react-router";
import { PopcornIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import type { Rating } from "@/data/ratings";

const sourceLabels = {
  imdb: {
    format: (value: number) => value.toFixed(1),
    icon: <span className="iconify size-4 simple-icons--imdb" />,
    name: "IMDb rating",
  },
  metacritic: {
    format: String,
    icon: <span className="iconify size-4 simple-icons--metacritic" />,
    name: "Metascore",
  },
  popcorn: {
    format: (value: number) => `${value}%`,
    icon: <PopcornIcon className="size-4" />,
    name: "Rotten Tomatoes audience score",
  },
  tomatoes: {
    format: (value: number) => `${value}%`,
    icon: <span className="iconify size-4 simple-icons--rottentomatoes" />,
    name: "Rotten Tomatoes critics score",
  },
} satisfies Record<
  Rating["source"],
  { format: (value: number) => string; icon: ReactNode; name: string }
>;

interface ExternalRatingsProps<TQueryKey extends QueryKey> {
  options: UseSuspenseQueryOptions<Rating[], Error, Rating[], TQueryKey>;
}

const renderNothing = () => null;

const ratingsSkeleton = <Skeleton className="h-5 w-40" />;

const RatingsList = <TQueryKey extends QueryKey>({
  options,
}: ExternalRatingsProps<TQueryKey>) => {
  const { data } = useSuspenseQuery(options);

  if (data.length === 0) {
    return null;
  }

  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1">
      {data.map(({ source, value }) => (
        <li
          className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums"
          key={source}
        >
          <span
            aria-hidden
            className="inline-flex text-muted-foreground"
            title={sourceLabels[source].name}
          >
            {sourceLabels[source].icon}
          </span>
          <span className="sr-only">{sourceLabels[source].name} </span>
          {sourceLabels[source].format(value)}
        </li>
      ))}
    </ul>
  );
};

/**
 * Third-party scores for a title. Ratings supplement the page, so a failed
 * lookup renders nothing instead of reaching the route's error boundary.
 */
export const ExternalRatings = <TQueryKey extends QueryKey>({
  options,
}: ExternalRatingsProps<TQueryKey>) => {
  const queryClient = useQueryClient();

  return (
    <CatchBoundary
      errorComponent={renderNothing}
      getResetKey={() => hashKey(options.queryKey)}
      onCatch={() => {
        // A suspense query rethrows a cached error on mount instead of refetching, so the failure is dropped for the next visit to try again.
        queryClient.removeQueries({ queryKey: options.queryKey });
      }}
    >
      {/* Only a browser looks the scores up, where BotID can turn a bot away, so a page load alone never spends the MDBList rate limit. The server HTML and the hydrating render both hold the skeleton, so the scores cannot arrive between them. */}
      <ClientOnly fallback={ratingsSkeleton}>
        <Suspense fallback={ratingsSkeleton}>
          <RatingsList options={options} />
        </Suspense>
      </ClientOnly>
    </CatchBoundary>
  );
};
