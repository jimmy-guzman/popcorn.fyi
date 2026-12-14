import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { TvIcon } from "lucide-react";

import { ListContent } from "@/components/shared/list-content";
import { ListContentSkeleton } from "@/components/shared/list-content-skeleton";
import { TVShowCard } from "@/components/tv/tv-show-card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { tvRecommendationsOptions } from "@/data/tv/details.recommendations";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

const RoutePending = () => (
  <section className="flex w-full flex-col gap-4">
    <h2 className="text-lg font-semibold tracking-tight">More like this</h2>
    <ListContentSkeleton />
  </section>
);

const RouteComponent = () => {
  const { id } = Route.useParams();

  const { data: recommendations } = useSuspenseQuery(
    tvRecommendationsOptions(id),
  );

  const tvShows = orEmpty(recommendations.results).filter(hasId);

  return (
    <section className="flex w-full flex-col gap-4">
      <h2 className="text-lg font-semibold tracking-tight">More like this</h2>
      {tvShows.length > 0 ? (
        <ListContent>
          {tvShows.map((tvShow) => (
            <li key={tvShow.id}>
              <TVShowCard tvShow={tvShow} />
            </li>
          ))}
        </ListContent>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TvIcon />
            </EmptyMedia>
            <EmptyTitle>Nothing like this yet</EmptyTitle>
            <EmptyDescription>
              TMDB has no recommendations for this TV show.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </section>
  );
};

export const Route = createFileRoute("/_layout/tv-shows/$id/recommendations")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  loader: async ({ context, params: { id } }) => {
    await context.queryClient.query({
      ...tvRecommendationsOptions(id),
      staleTime: "static",
    });
  },
});
