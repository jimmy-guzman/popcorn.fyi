import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { MediaCredits } from "@/components/media/media-credits";
import { MediaCreditsSkeleton } from "@/components/media/media-credits-skeleton";
import { movieCreditsOptions } from "@/data/movie/details.credits";

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { data: credits } = useSuspenseQuery(movieCreditsOptions(id));

  return <MediaCredits credits={credits} />;
};

export const Route = createFileRoute("/_layout/movies/$id/credits")({
  component: RouteComponent,
  pendingComponent: MediaCreditsSkeleton,
  loader: async ({ context, params: { id } }) => {
    await context.queryClient.query({
      ...movieCreditsOptions(id),
      staleTime: "static",
    });
  },
});
