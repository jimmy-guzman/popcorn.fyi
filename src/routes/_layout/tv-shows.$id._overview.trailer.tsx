import { useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  useCanGoBack,
  useRouter,
} from "@tanstack/react-router";

import { MediaTrailerDialog } from "@/components/media/media-trailer-dialog";
import { tvVideosOptions } from "@/data/tv/details.videos";
import { selectYoutubeTrailer } from "@/lib/tmdb-youtube";

const RouteComponent = () => {
  const { id } = Route.useParams();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();

  const { data: trailer } = useSuspenseQuery({
    ...tvVideosOptions(id),
    select: selectYoutubeTrailer,
  });

  return (
    <MediaTrailerDialog
      handleClose={() => {
        // Closing undoes the step that opened the dialog, so Back does not reopen it. A shared link has no step in the app to undo, so its entry becomes the title page.
        if (canGoBack) {
          router.history.back();

          return;
        }

        void navigate({ replace: true, to: "/tv-shows/$id" });
      }}
      trailer={trailer}
    />
  );
};

export const Route = createFileRoute("/_layout/tv-shows/$id/_overview/trailer")(
  {
    component: RouteComponent,
    // The dialog opens over the overview, so the page-sized default pending view would grow the page under it while the videos load.
    pendingComponent: () => null,
    loader: async ({ context, params: { id } }) => {
      await context.queryClient.query({
        ...tvVideosOptions(id),
        staleTime: "static",
      });
    },
  },
);
