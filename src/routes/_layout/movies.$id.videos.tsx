import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { VideoIcon } from "lucide-react";

import { MediaVideoCard } from "@/components/media/media-video-card";
import { ListContent } from "@/components/shared/list-content";
import { Prose } from "@/components/shared/prose";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { movieVideosOptions } from "@/data/movie/details.videos";
import { orEmpty } from "@/lib/array";

// Twelve cards fill two rows at the widest column count.
const videoTiles = Array.from({ length: 12 }, (_, index) => index);

const RoutePending = () => (
  <section className="flex w-full flex-col gap-8">
    <Prose>
      <h2>Videos</h2>
    </Prose>
    <ListContent aria-hidden>
      {videoTiles.map((tile) => (
        <li className="flex flex-col gap-3" key={tile}>
          <Skeleton className="aspect-video w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-1/3" />
        </li>
      ))}
    </ListContent>
  </section>
);

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { data: videos } = useSuspenseQuery(movieVideosOptions(id));

  const results = orEmpty(videos.results).filter(
    (video) => video.site === "YouTube" && Boolean(video.key),
  );

  return (
    <section className="flex w-full flex-col gap-8">
      <Prose>
        <h2>Videos</h2>
      </Prose>
      {results.length > 0 ? (
        <ListContent>
          {results.map((video) => (
            <li key={video.id}>
              <MediaVideoCard video={video} />
            </li>
          ))}
        </ListContent>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <VideoIcon />
            </EmptyMedia>
            <EmptyTitle>No videos yet</EmptyTitle>
            <EmptyDescription>
              TMDB has no trailers or clips for this movie.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </section>
  );
};

export const Route = createFileRoute("/_layout/movies/$id/videos")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  loader: async ({ context, params: { id } }) => {
    await context.queryClient.query({
      ...movieVideosOptions(id),
      staleTime: "static",
    });
  },
});
