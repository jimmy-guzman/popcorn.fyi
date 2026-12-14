import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ClapperboardIcon } from "lucide-react";

import { PersonFilmography } from "@/components/people/person-filmography";
import { PersonFilmographySkeleton } from "@/components/people/person-filmography-skeleton";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { personDetailsOptions } from "@/data/people/details";
import { personCreditsOptions } from "@/data/people/details.credits";
import { listFilmography } from "@/lib/filmography";
import { FilmographySearchSchema } from "@/schemas/filmography";

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { department } = Route.useLoaderData();
  const { data: credits } = useSuspenseQuery(personCreditsOptions(id));
  const search = Route.useSearch();
  const titles = listFilmography(credits);

  return titles.length > 0 ? (
    <PersonFilmography
      id={id}
      knownFor={department}
      search={search}
      titles={titles}
    />
  ) : (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ClapperboardIcon />
        </EmptyMedia>
        <EmptyTitle>No credits yet</EmptyTitle>
        <EmptyDescription>
          TMDB lists no movies or TV shows for this person.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
};

export const Route = createFileRoute("/_layout/people/$id/credits")({
  component: RouteComponent,
  pendingComponent: PersonFilmographySkeleton,
  validateSearch: FilmographySearchSchema,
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
