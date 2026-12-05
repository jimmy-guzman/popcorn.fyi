import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Fragment } from "react/jsx-runtime";
import { isTruthy } from "remeda";

import { MediaOverviewList } from "@/components/media/media-overview-list";
import { Prose } from "@/components/shared/prose";
import { tvDetailsOptions } from "@/data/tv/details";
import { orEmpty } from "@/lib/array";
import { date } from "@/lib/date";
import { language } from "@/lib/language";
import { hasId } from "@/lib/predicates";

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
    <section className="flex w-full flex-col gap-8">
      <Prose>
        <h2>Overview</h2>
      </Prose>
      <MediaOverviewList items={overview} />
    </section>
  );
};

export const Route = createFileRoute("/_layout/tv-shows/$id/")({
  component: RouteComponent,
});
