import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { MovieCard } from "@/components/movie/movie-card";
import { ListContent } from "@/components/shared/list-content";
import { ListContentSkeleton } from "@/components/shared/list-content-skeleton";
import { Prose } from "@/components/shared/prose";
import { TVShowCard } from "@/components/tv/tv-show-card";
import { personDetailsOptions } from "@/data/people/details";
import { personCreditsOptions } from "@/data/people/details.credits";
import { hasId } from "@/lib/predicates";
import { getKnownForHighlights } from "@/lib/tmdb-person";

const RoutePending = () => (
  <div className="grid grid-cols-1 gap-8">
    <Prose>
      <h2>Known for</h2>
    </Prose>
    <ListContentSkeleton />
  </div>
);

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { department } = Route.useLoaderData();
  const { data: credits } = useSuspenseQuery(personCreditsOptions(id));
  const knownForHighlights = getKnownForHighlights(credits, department);

  return (
    <div className="grid grid-cols-1 gap-8">
      <Prose>
        <h2>Known for</h2>
      </Prose>

      <ListContent>
        {knownForHighlights.filter(hasId).map((result) => {
          if (result.media_type === "movie") {
            return (
              <li key={result.id}>
                <MovieCard movie={result} />
              </li>
            );
          }

          return (
            <li key={result.id}>
              <TVShowCard tvShow={result} />
            </li>
          );
        })}
      </ListContent>
    </div>
  );
};

export const Route = createFileRoute("/_layout/people/$id/")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  loader: async ({ context, params: { id } }) => {
    const [person] = await Promise.all([
      context.queryClient.query({
        ...personDetailsOptions(id),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...personCreditsOptions(id),
        staleTime: "static",
      }),
    ]);

    return { department: person.known_for_department };
  },
});
