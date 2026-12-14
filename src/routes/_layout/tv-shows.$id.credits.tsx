import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { MediaCredits } from "@/components/media/media-credits";
import { MediaCreditsSkeleton } from "@/components/media/media-credits-skeleton";
import { tvCreditsOptions } from "@/data/tv/details.credits";

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { data: credits } = useSuspenseQuery(tvCreditsOptions(id));

  return <MediaCredits credits={credits} />;
};

export const Route = createFileRoute("/_layout/tv-shows/$id/credits")({
  component: RouteComponent,
  pendingComponent: MediaCreditsSkeleton,
  loader: async ({ context, params: { id } }) => {
    await context.queryClient.query({
      ...tvCreditsOptions(id),
      staleTime: "static",
    });
  },
});
