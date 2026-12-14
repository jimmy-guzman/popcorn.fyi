import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { TvIcon } from "lucide-react";
import { isTruthy } from "remeda";

import { PosterFrame } from "@/components/media/poster-frame";
import { ListContentSkeleton } from "@/components/shared/list-content-skeleton";
import { Prose } from "@/components/shared/prose";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { tvDetailsOptions } from "@/data/tv/details";
import { orEmpty } from "@/lib/array";
import { year } from "@/lib/date";
import { hasKey } from "@/lib/predicates";

const RoutePending = () => (
  <section className="flex w-full flex-col gap-8">
    <Prose>
      <h2>Seasons</h2>
    </Prose>
    <ListContentSkeleton />
  </section>
);

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { data: tvShow } = useSuspenseQuery(tvDetailsOptions(id));
  const seasons = orEmpty(tvShow.seasons).filter(hasKey("season_number"));

  if (seasons.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TvIcon />
          </EmptyMedia>
          <EmptyTitle>No seasons yet</EmptyTitle>
          <EmptyDescription>
            TMDB has no season information for this TV show.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <section className="flex w-full flex-col gap-8">
      <Prose>
        <h2>Seasons</h2>
      </Prose>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {seasons.map((season) => (
          <li key={season.season_number}>
            <Link
              aria-label={season.name}
              className="group flex flex-col gap-2 outline-none"
              params={{ id, season: season.season_number }}
              to="/tv-shows/$id/seasons/$season"
            >
              <PosterFrame
                alt={season.name ?? "Season"}
                path={season.poster_path}
              />
              <div className="flex flex-col gap-0.5 text-sm">
                <span className="line-clamp-2 font-medium text-pretty">
                  {season.name}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {[
                    isTruthy(season.air_date)
                      ? year(season.air_date)
                      : undefined,
                    isTruthy(season.episode_count)
                      ? `${season.episode_count} episodes`
                      : undefined,
                  ]
                    .filter(isTruthy)
                    .join(" · ")}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export const Route = createFileRoute("/_layout/tv-shows/$id/seasons/")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  loader: async ({ context, params: { id } }) => {
    await context.queryClient.query({
      ...tvDetailsOptions(id),
      staleTime: "static",
    });
  },
});
