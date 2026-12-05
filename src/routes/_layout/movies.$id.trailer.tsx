import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { MediaTrailerDialog } from "@/components/media/media-trailer-dialog";
import { movieVideosOptions } from "@/data/movie/details.videos";
import { selectYoutubeTrailer } from "@/lib/tmdb-youtube";

const RouteComponent = () => {
  const { id } = Route.useParams();
  const navigate = Route.useNavigate();

  const { data: trailer } = useSuspenseQuery({
    ...movieVideosOptions(id),
    select: selectYoutubeTrailer,
  });

  return (
    <MediaTrailerDialog
      handleClose={() => {
        void navigate({ to: "/movies/$id" });
      }}
      trailer={trailer}
    />
  );
};

export const Route = createFileRoute("/_layout/movies/$id/trailer")({
  component: RouteComponent,
  loader: async ({ context, params: { id } }) => {
    await context.queryClient.query({
      ...movieVideosOptions(id),
      staleTime: "static",
    });
  },
});
