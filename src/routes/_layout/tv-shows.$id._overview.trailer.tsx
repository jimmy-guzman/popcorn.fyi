import { noop } from "@tanstack/react-query";
import {
  createFileRoute,
  useCanGoBack,
  useRouter,
} from "@tanstack/react-router";

import { MediaTrailerDialog } from "@/components/media/media-trailer-dialog";
import { tvVideosOptions } from "@/data/tv/details.videos";

const RouteComponent = () => {
  const { id } = Route.useParams();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();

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
      options={tvVideosOptions(id)}
    />
  );
};

export const Route = createFileRoute("/_layout/tv-shows/$id/_overview/trailer")(
  {
    component: RouteComponent,
    // The dialog shows its own loading. Infinity keeps the overview on screen while the route's code loads, where the router would otherwise show its page-sized pending view for at least 500ms.
    pendingMs: Number.POSITIVE_INFINITY,
    loader: ({ context, params: { id } }) => {
      void context.queryClient
        .query({ ...tvVideosOptions(id), staleTime: "static" })
        .catch(noop);
    },
  },
);
