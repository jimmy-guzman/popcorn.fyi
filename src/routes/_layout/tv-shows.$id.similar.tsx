import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { ListContent } from "@/components/shared/list-content";
import { Prose } from "@/components/shared/prose";
import { TVShowCard } from "@/components/tv/tv-show-card";
import { tvSimilarOptions } from "@/data/tv/details.similar";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { data: similar } = useSuspenseQuery(tvSimilarOptions(id));

  return (
    <section className="flex w-full flex-col gap-8">
      <Prose>
        <h2>Similar</h2>
      </Prose>
      <ListContent>
        {orEmpty(similar.results)
          .filter(hasId)
          .map((tvShow) => (
            <li key={tvShow.id}>
              <TVShowCard tvShow={tvShow} />
            </li>
          ))}
      </ListContent>
    </section>
  );
};

export const Route = createFileRoute("/_layout/tv-shows/$id/similar")({
  component: RouteComponent,
  loader: async ({ context, params: { id } }) => {
    await context.queryClient.query({
      ...tvSimilarOptions(id),
      staleTime: "static",
    });
  },
});
