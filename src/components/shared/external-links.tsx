import type { QueryKey, UseSuspenseQueryOptions } from "@tanstack/react-query";
import {
  hashKey,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { CatchBoundary, ClientOnly } from "@tanstack/react-router";
import { cn } from "cn";
import { Suspense } from "react";
import { isTruthy } from "remeda";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ExternalIds } from "@/data/external-ids";
import { wikipediaOptions } from "@/data/wikipedia";

interface ExternalLinksProps<TQueryKey extends QueryKey> {
  options: UseSuspenseQueryOptions<ExternalIds, Error, ExternalIds, TQueryKey>;
}

const renderNothing = () => null;

const ExternalLinksSkeleton = () => (
  <>
    <Skeleton className="h-8 w-20" />
    <Skeleton className="h-8 w-24" />
  </>
);

const wikipediaLinkSkeleton = <Skeleton className="h-8 w-24" />;

const WikipediaLink = ({ wikidataId }: { wikidataId: string }) => {
  const { data: url } = useSuspenseQuery(wikipediaOptions(wikidataId));

  if (url === null) {
    return null;
  }

  return (
    <a
      className={cn(buttonVariants({ variant: "outline" }), "touch-target")}
      href={url}
      rel="noreferrer"
      target="_blank"
    >
      Wikipedia{" "}
      <span
        className="iconify size-4 simple-icons--wikipedia"
        data-icon="inline-end"
      />
    </a>
  );
};

const ExternalLinksList = <TQueryKey extends QueryKey>({
  options,
}: ExternalLinksProps<TQueryKey>) => {
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(options);
  const wikidataId = data.wikidata_id;

  return (
    <>
      {isTruthy(data.imdb_url) && (
        <a
          className={cn(buttonVariants({ variant: "outline" }), "touch-target")}
          href={data.imdb_url}
          rel="noreferrer"
          target="_blank"
        >
          IMDb{" "}
          <span
            className="iconify size-4 simple-icons--imdb"
            data-icon="inline-end"
          />
        </a>
      )}
      {isTruthy(wikidataId) && (
        // Wikidata failing hides only its own link, since the IMDb link comes from TMDB.
        <CatchBoundary
          errorComponent={renderNothing}
          getResetKey={() => wikidataId}
          onCatch={() => {
            // A suspense query rethrows a cached error on mount instead of refetching, so the failure is dropped for the next visit to try again.
            queryClient.removeQueries({
              queryKey: wikipediaOptions(wikidataId).queryKey,
            });
          }}
        >
          {/* Only a browser looks the article up, where BotID can turn a bot away, so a page load alone never spends the Wikidata rate limit. */}
          <ClientOnly fallback={wikipediaLinkSkeleton}>
            <Suspense fallback={wikipediaLinkSkeleton}>
              <WikipediaLink wikidataId={wikidataId} />
            </Suspense>
          </ClientOnly>
        </CatchBoundary>
      )}
    </>
  );
};

/**
 * Links to a movie's, TV show's, or person's pages on other sites. The links
 * supplement the page, so a failed lookup renders nothing instead of reaching
 * the route's error boundary. Wikipedia comes last and is often missing, so
 * render the links at the end of a row: then its empty slot moves no button.
 */
export const ExternalLinks = <TQueryKey extends QueryKey>({
  options,
}: ExternalLinksProps<TQueryKey>) => (
  <CatchBoundary
    errorComponent={renderNothing}
    getResetKey={() => hashKey(options.queryKey)}
  >
    <Suspense fallback={<ExternalLinksSkeleton />}>
      <ExternalLinksList options={options} />
    </Suspense>
  </CatchBoundary>
);
