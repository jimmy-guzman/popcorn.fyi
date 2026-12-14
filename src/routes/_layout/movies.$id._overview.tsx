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
import { MovieCard } from "@/components/movie/movie-card";
import { buttonVariants } from "@/components/ui/button";
import { movieDetailsOptions } from "@/data/movie/details";
import { movieCreditsOptions } from "@/data/movie/details.credits";
import { movieProvidersOptions } from "@/data/movie/details.providers";
import { movieRecommendationsOptions } from "@/data/movie/details.recommendations";
import { orEmpty } from "@/lib/array";
import { currency } from "@/lib/currency";
import { date } from "@/lib/date";
import { language } from "@/lib/language";
import { hasId } from "@/lib/predicates";
import { time } from "@/lib/time";

const ONE_MINUTE_MS = 60_000;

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
  const { data: movie } = useSuspenseQuery(movieDetailsOptions(id));

  const productionCompanies = orEmpty(movie.production_companies).filter(hasId);

  const overview = [
    {
      title: "Release date",
      value: isTruthy(movie.release_date) ? date(movie.release_date) : "N/A",
    },

    {
      title: "Original title",
      value: movie.original_title,
    },
    {
      title: "Runtime",
      value: isTruthy(movie.runtime)
        ? time(movie.runtime * ONE_MINUTE_MS)
        : "N/A",
    },
    {
      title: "Budget",
      value: isTruthy(movie.budget) ? currency(movie.budget) : "N/A",
    },
    {
      title: "Revenue",
      value: isTruthy(movie.revenue) ? currency(movie.revenue) : "N/A",
    },
    {
      title: "Language",
      value: isTruthy(movie.original_language)
        ? language(movie.original_language)
        : undefined,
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
                  to="/movies/discover"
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
      value: movie.production_countries
        ?.map((country) => country.name)
        .filter(isTruthy)
        .join(", "),
    },
  ];

  return (
    <div className="flex w-full flex-col gap-10">
      <ShelfQuery
        fallback={<MediaShelfSkeleton title="Top cast" />}
        options={movieCreditsOptions(id)}
      >
        {(credits) => {
          const cast = orEmpty(credits.cast).filter(hasId).slice(0, CAST_LIMIT);

          return cast.length > 0 ? (
            <MediaShelf
              action={
                <Link
                  className={viewAllClassName}
                  params={{ id }}
                  to="/movies/$id/credits"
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
        options={movieRecommendationsOptions(id)}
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
                  to="/movies/$id/recommendations"
                >
                  View all
                </Link>
              }
              title="More like this"
            >
              {related.map((title) => (
                <li key={title.id}>
                  <MovieCard movie={title} />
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

export const Route = createFileRoute("/_layout/movies/$id/_overview")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  loader: ({ context, params: { id } }) => {
    void context.queryClient.query(movieProvidersOptions(id)).catch(noop);

    void context.queryClient.query(movieCreditsOptions(id)).catch(noop);
    void context.queryClient.query(movieRecommendationsOptions(id)).catch(noop);
  },
});
