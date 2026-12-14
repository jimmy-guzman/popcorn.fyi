import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ClapperboardIcon } from "lucide-react";

import { MovieCard } from "@/components/movie/movie-card";
import { ListContent } from "@/components/shared/list-content";
import { ListContentSkeleton } from "@/components/shared/list-content-skeleton";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { movieRecommendationsOptions } from "@/data/movie/details.recommendations";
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
    movieRecommendationsOptions(id),
  );

  const movies = orEmpty(recommendations.results).filter(hasId);

  return (
    <section className="flex w-full flex-col gap-4">
      <h2 className="text-lg font-semibold tracking-tight">More like this</h2>
      {movies.length > 0 ? (
        <ListContent>
          {movies.map((movie) => (
            <li key={movie.id}>
              <MovieCard movie={movie} />
            </li>
          ))}
        </ListContent>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ClapperboardIcon />
            </EmptyMedia>
            <EmptyTitle>Nothing like this yet</EmptyTitle>
            <EmptyDescription>
              TMDB has no recommendations for this movie.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </section>
  );
};

export const Route = createFileRoute("/_layout/movies/$id/recommendations")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  loader: async ({ context, params: { id } }) => {
    await context.queryClient.query({
      ...movieRecommendationsOptions(id),
      staleTime: "static",
    });
  },
});
