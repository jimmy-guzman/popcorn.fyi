import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { isNonNullish, isTruthy } from "remeda";
import * as v from "valibot";

import { Prose } from "@/components/shared/prose";
import { TvSeasonBreadcrumb } from "@/components/tv/tv-season-breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { tvEpisodeOptions } from "@/data/tv/details.episode";
import { tvSeasonOptions } from "@/data/tv/details.season";
import { orEmpty } from "@/lib/array";
import { date } from "@/lib/date";
import { hasKey } from "@/lib/predicates";
import { tmdbImageUrl } from "@/lib/tmdb-images";
import { EpisodePathParamsSchema } from "@/schemas/path-params";

const RoutePending = () => (
  <section aria-hidden className="flex w-full flex-col gap-8">
    <Skeleton className="h-5 w-72" />
    <Skeleton className="h-8 w-1/2" />
    <Skeleton className="aspect-video w-full max-w-3xl" />
    <Skeleton className="h-5 w-48" />
    <div className="flex max-w-prose flex-col gap-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  </section>
);

const RouteComponent = () => {
  const { episode, id, season } = Route.useParams();

  const { data: details } = useSuspenseQuery(
    tvEpisodeOptions({ episode, id, season }),
  );

  const { data: seasonDetails } = useSuspenseQuery(
    tvSeasonOptions({ id, season }),
  );

  const numbers = orEmpty(seasonDetails.episodes)
    .filter(hasKey("episode_number"))
    .map((item) => item.episode_number);

  const index = numbers.indexOf(episode);
  const previous = numbers[index - 1];
  const next = index === -1 ? undefined : numbers[index + 1];

  return (
    <section className="flex w-full flex-col gap-8">
      <TvSeasonBreadcrumb
        episodeName={details.name}
        id={id}
        season={season}
        seasonName={seasonDetails.name}
      />
      <Prose>
        <h2>
          <span className="tabular-nums">{details.episode_number}.</span>{" "}
          {details.name}
        </h2>
      </Prose>
      {isTruthy(details.still_path) ? (
        <img
          alt={details.name ?? "Episode still"}
          className="aspect-video w-full max-w-3xl rounded-lg bg-muted object-cover"
          decoding="async"
          src={tmdbImageUrl(details.still_path, "w1280")}
        />
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        {isNonNullish(details.vote_average) ? (
          <Badge variant="default">{details.vote_average.toFixed(1)}</Badge>
        ) : null}
        <span className="text-muted-foreground tabular-nums">
          {[
            isTruthy(details.air_date) ? date(details.air_date) : undefined,
            isTruthy(details.runtime) ? `${details.runtime} min` : undefined,
          ]
            .filter(isTruthy)
            .join(" · ")}
        </span>
      </div>
      {isTruthy(details.overview) ? (
        <Prose>
          <p>{details.overview}</p>
        </Prose>
      ) : null}
      <nav className="flex flex-wrap items-center justify-between gap-2">
        <Button
          disabled={previous === undefined}
          nativeButton={previous === undefined}
          render={
            previous === undefined ? undefined : (
              <Link
                params={{ episode: previous, id, season }}
                resetScroll={false}
                to="/tv-shows/$id/seasons/$season/episodes/$episode"
              />
            )
          }
          variant="outline"
        >
          <ChevronLeftIcon data-icon="inline-start" />
          Previous episode
        </Button>
        <Button
          disabled={next === undefined}
          nativeButton={next === undefined}
          render={
            next === undefined ? undefined : (
              <Link
                params={{ episode: next, id, season }}
                resetScroll={false}
                to="/tv-shows/$id/seasons/$season/episodes/$episode"
              />
            )
          }
          variant="outline"
        >
          Next episode
          <ChevronRightIcon data-icon="inline-end" />
        </Button>
      </nav>
    </section>
  );
};

export const Route = createFileRoute(
  "/_layout/tv-shows/$id/seasons/$season/episodes/$episode",
)({
  component: RouteComponent,
  pendingComponent: RoutePending,
  params: {
    parse: (params) => v.parse(EpisodePathParamsSchema, params),
  },
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.query({
        ...tvEpisodeOptions(params),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...tvSeasonOptions({ id: params.id, season: params.season }),
        staleTime: "static",
      }),
    ]);
  },
});
