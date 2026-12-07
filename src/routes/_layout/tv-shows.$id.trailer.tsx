import { noop, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { MediaTrailerDialog } from "@/components/media/media-trailer-dialog";
import { tvSeriesProvidersOptions } from "@/data/tv/details.providers";
import { tvVideosOptions } from "@/data/tv/details.videos";
import { selectYoutubeTrailer } from "@/lib/tmdb-youtube";

const RouteComponent = () => {
  const { id } = Route.useParams();
  const navigate = Route.useNavigate();

  const { data: trailer } = useSuspenseQuery({
    ...tvVideosOptions(id),
    select: selectYoutubeTrailer,
  });

  return (
    <MediaTrailerDialog
      handleClose={() => {
        void navigate({ to: "/tv-shows/$id" });
      }}
      trailer={trailer}
    />
  );
};

export const Route = createFileRoute("/_layout/tv-shows/$id/trailer")({
  component: RouteComponent,
  loader: async ({ context, params: { id } }) => {
    void context.queryClient.query(tvSeriesProvidersOptions(id)).catch(noop);

    await context.queryClient.query({
      ...tvVideosOptions(id),
      staleTime: "static",
    });
  },
});
