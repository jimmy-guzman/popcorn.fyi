import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Prose } from "@/components/shared/prose";
import { CastCreditsTable } from "@/components/table/cast-credits-table";
import { CrewCreditsTable } from "@/components/table/crew-credits-table";
import { personCreditsOptions } from "@/data/people/details.credits";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

const RouteComponent = () => {
  const { id } = Route.useParams();

  const { data: credits } = useSuspenseQuery(personCreditsOptions(id));

  const cast = orEmpty(credits.cast).filter(hasId);
  const crew = orEmpty(credits.crew).filter(hasId);

  return (
    <div className="flex w-full flex-col gap-4">
      <Prose>
        <h2>Credits</h2>
      </Prose>
      <Prose>
        <h3>Cast</h3>
      </Prose>
      {cast.length > 0 ? (
        <CastCreditsTable credits={cast} />
      ) : (
        <Prose>
          <p>No cast credits available.</p>
        </Prose>
      )}
      <Prose>
        <h3>Crew</h3>
      </Prose>
      {crew.length > 0 ? (
        <CrewCreditsTable credits={crew} />
      ) : (
        <Prose>
          <p>No crew credits available.</p>
        </Prose>
      )}
    </div>
  );
};

export const Route = createFileRoute("/_layout/people/$id/credits")({
  component: RouteComponent,
  loader: async ({ context, params: { id } }) => {
    await context.queryClient.query({
      ...personCreditsOptions(id),
      staleTime: "static",
    });
  },
});
