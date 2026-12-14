import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LayersIcon } from "lucide-react";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { MovieCard } from "@/components/movie/movie-card";
import { ListContent } from "@/components/shared/list-content";
import { ListContentSkeleton } from "@/components/shared/list-content-skeleton";
import { Prose } from "@/components/shared/prose";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { site } from "@/config/site";
import { collectionOptions } from "@/data/collection";
import { orEmpty } from "@/lib/array";
import { seo } from "@/lib/seo";
import { tmdbImageUrl } from "@/lib/tmdb-images";
import { PathParamsSchema } from "@/schemas/path-params";

const RoutePending = () => (
  <div className="flex flex-col gap-8">
    <div className="flex flex-col gap-4">
      <Skeleton className="h-10 w-2/3" />
      <div className="flex max-w-prose flex-col gap-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
    <ListContentSkeleton />
  </div>
);

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { data: collection } = useSuspenseQuery(collectionOptions(id));

  const parts = orEmpty(collection.parts).toSorted((a, b) =>
    (a.release_date ?? "").localeCompare(b.release_date ?? ""),
  );

  return (
    <div className="flex flex-col gap-8">
      <Prose>
        <h1>{collection.name}</h1>
        {isTruthy(collection.overview) ? <p>{collection.overview}</p> : null}
      </Prose>
      {parts.length > 0 ? (
        <ListContent>
          {parts.map((movie) => (
            <li key={movie.id}>
              <MovieCard movie={movie} />
            </li>
          ))}
        </ListContent>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LayersIcon />
            </EmptyMedia>
            <EmptyTitle>No movies yet</EmptyTitle>
            <EmptyDescription>
              TMDB has no movies listed in this collection.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
};

export const Route = createFileRoute("/_layout/collections/$id")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  params: {
    parse: (params) => v.parse(PathParamsSchema, params),
  },
  loader: async ({ context, params: { id } }) => {
    const data = await context.queryClient.query({
      ...collectionOptions(id),
      staleTime: "static",
    });

    return {
      seo: {
        description: data.overview,
        image: isTruthy(data.poster_path)
          ? tmdbImageUrl(data.poster_path)
          : undefined,
        title: isTruthy(data.name)
          ? `${data.name} | ${site.title}`
          : `Collection | ${site.title}`,
      },
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? seo(loaderData.seo) : undefined,
  }),
});
