import { noop, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { PersonDetails } from "@/components/people/person-details";
import { PersonDetailsPending } from "@/components/people/person-details-pending";
import { site } from "@/config/site";
import { personDetailsOptions } from "@/data/people/details";
import { personExternalOptions } from "@/data/people/details.external";
import { seo } from "@/lib/seo";
import { tmdbImageUrl } from "@/lib/tmdb-images";
import { PathParamsSchema } from "@/schemas/path-params";

const RoutePending = () => {
  const { id } = Route.useParams();

  return <PersonDetailsPending id={id} />;
};

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { data: person } = useSuspenseQuery(personDetailsOptions(id));

  return <PersonDetails person={person} />;
};

export const Route = createFileRoute("/_layout/people/$id")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  params: {
    parse: (params) => v.parse(PathParamsSchema, params),
  },
  loader: async ({ context, params: { id } }) => {
    const data = await context.queryClient.query({
      ...personDetailsOptions(id),
      staleTime: "static",
    });

    void context.queryClient.query(personExternalOptions(id)).catch(noop);

    return {
      seo: {
        image: isTruthy(data.profile_path)
          ? tmdbImageUrl(data.profile_path)
          : undefined,
        title: isTruthy(data.name)
          ? `${data.name} | People | ${site.title}`
          : `People | ${site.title}`,
      },
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? seo(loaderData.seo) : undefined,
  }),
});
