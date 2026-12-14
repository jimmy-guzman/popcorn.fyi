import { noop } from "@tanstack/react-query";
import {
  createFileRoute,
  useCanGoBack,
  useRouter,
} from "@tanstack/react-router";

import { MediaTrailerDialog } from "@/components/media/media-trailer-dialog";
import { movieVideosOptions } from "@/data/movie/details.videos";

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

        void navigate({ replace: true, to: "/movies/$id" });
      }}
      options={movieVideosOptions(id)}
    />
  );
};

export const Route = createFileRoute("/_layout/movies/$id/_overview/trailer")({
  component: RouteComponent,
  loader: ({ context, params: { id } }) => {
    void context.queryClient
      .query({ ...movieVideosOptions(id), staleTime: "static" })
      .catch(noop);
  },
});
