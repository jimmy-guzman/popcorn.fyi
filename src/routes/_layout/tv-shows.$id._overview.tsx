import { noop, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { cn } from "cn";
import { Fragment } from "react/jsx-runtime";
import { isTruthy } from "remeda";

import { CastMember } from "@/components/media/cast-member";
import { MediaOverviewList } from "@/components/media/media-overview-list";
import { MediaShelf } from "@/components/media/media-shelf";
import { MediaShelfSkeleton } from "@/components/media/media-shelf-skeleton";
import { ShelfQuery } from "@/components/media/shelf-query";
import { TVShowCard } from "@/components/tv/tv-show-card";
import { buttonVariants } from "@/components/ui/button";
import { tvDetailsOptions } from "@/data/tv/details";
import { tvCreditsOptions } from "@/data/tv/details.credits";
import { tvSeriesProvidersOptions } from "@/data/tv/details.providers";
import { tvRecommendationsOptions } from "@/data/tv/details.recommendations";
import { orEmpty } from "@/lib/array";
import { date } from "@/lib/date";
import { language } from "@/lib/language";
import { hasId } from "@/lib/predicates";

const CAST_LIMIT = 12;

const viewAllClassName = cn(
  buttonVariants({ size: "sm", variant: "ghost" }),
  "touch-target",
);

const RoutePending = () => (
  <div className="flex w-full flex-col gap-10">
    <MediaShelfSkeleton title="Top cast" />
    <MediaShelfSkeleton title="More like this" />
  </div>
);

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { data: tvShow } = useSuspenseQuery(tvDetailsOptions(id));

  const createdBy = orEmpty(tvShow.created_by).filter(hasId);

  const productionCompanies = orEmpty(tvShow.production_companies).filter(
    hasId,
  );

  const overview = [
    {
      title: "Created by",
      value:
        createdBy.length > 0
          ? createdBy.map((creator, index, array) => (
              <Fragment key={creator.id}>
                <Link
                  className="text-primary underline-offset-4 hover:underline"
                  params={{ id: creator.id }}
                  to="/people/$id"
                >
                  {creator.name}
                </Link>
                {array.length - 1 === index ? " " : ", "}
              </Fragment>
            ))
          : "N/A",
    },
    {
      title: "Original name",
      value: tvShow.original_name,
    },
    {
      title: "First air date",
      value: isTruthy(tvShow.first_air_date)
        ? date(tvShow.first_air_date)
        : "N/A",
    },
    {
      title: "Last air date",
      value: isTruthy(tvShow.last_air_date)
        ? date(tvShow.last_air_date)
        : "N/A",
    },
    {
      title: "Seasons",
      value: tvShow.seasons?.length,
    },
    {
      title: "Episodes",
      value: tvShow.number_of_episodes,
    },
    {
      title: "Language",
      value: tvShow.languages?.map((code) => language(code)).join(", "),
    },
    {
      title: "Production companies",
      value:
        productionCompanies.length > 0
          ? productionCompanies.map((productionCompany, index, array) => (
              <Fragment key={productionCompany.id}>
                <Link
                  className="text-primary underline-offset-4 hover:underline"
                  search={{ with_companies: String(productionCompany.id) }}
                  to="/tv-shows/discover"
                >
                  {productionCompany.name}
                </Link>
                {array.length - 1 === index ? " " : ", "}
              </Fragment>
            ))
          : "N/A",
    },
    {
      title: "Production countries",
      value: tvShow.production_countries
        ?.map((country) => country.name)
        .filter(isTruthy)
        .join(", "),
    },
    {
      title: "Networks",
      value: tvShow.networks
        ?.map((network) => network.name)
        .filter(isTruthy)
        .join(", "),
    },
  ];

  return (
    <div className="flex w-full flex-col gap-10">
      <ShelfQuery
        fallback={<MediaShelfSkeleton title="Top cast" />}
        options={tvCreditsOptions(id)}
      >
        {(credits) => {
          const cast = orEmpty(credits.cast).filter(hasId).slice(0, CAST_LIMIT);

          return cast.length > 0 ? (
            <MediaShelf
              action={
                <Link
                  className={viewAllClassName}
                  params={{ id }}
                  to="/tv-shows/$id/credits"
                >
                  Full cast and crew
                </Link>
              }
              title="Top cast"
            >
              {cast.map((person) => (
                <li key={person.id}>
                  <CastMember person={person} />
                </li>
              ))}
            </MediaShelf>
          ) : null;
        }}
      </ShelfQuery>
      <ShelfQuery
        fallback={<MediaShelfSkeleton title="More like this" />}
        options={tvRecommendationsOptions(id)}
      >
        {(recommendations) => {
          const related = orEmpty(recommendations.results);

          return related.length > 0 ? (
            <MediaShelf
              action={
                <Link
                  aria-label="View all recommendations"
                  className={viewAllClassName}
                  params={{ id }}
                  to="/tv-shows/$id/recommendations"
                >
                  View all
                </Link>
              }
              title="More like this"
            >
              {related.map((title) => (
                <li key={title.id}>
                  <TVShowCard tvShow={title} />
                </li>
              ))}
            </MediaShelf>
          ) : null;
        }}
      </ShelfQuery>
      <section aria-labelledby="details" className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight" id="details">
          Details
        </h2>
        <MediaOverviewList items={overview} />
      </section>
      {/* The trailer opens as a dialog over this page, so the page stays behind it. */}
      <Outlet />
    </div>
  );
};

export const Route = createFileRoute("/_layout/tv-shows/$id/_overview")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  loader: ({ context, params: { id } }) => {
    void context.queryClient.query(tvSeriesProvidersOptions(id)).catch(noop);

    void context.queryClient.query(tvCreditsOptions(id)).catch(noop);
    void context.queryClient.query(tvRecommendationsOptions(id)).catch(noop);
  },
});
