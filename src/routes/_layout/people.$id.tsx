import { noop, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { PersonDetails } from "@/components/people/person-details";
import { site } from "@/config/site";
import { prefetchExternalLinks } from "@/data/external-ids";
import { personDetailsOptions } from "@/data/people/details";
import { personExternalOptions } from "@/data/people/details.external";
import { seo } from "@/lib/seo";
import { tmdbImageUrl } from "@/lib/tmdb-images";
import { PathParamsSchema } from "@/schemas/path-params";

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { data: person } = useSuspenseQuery(personDetailsOptions(id));

  return <PersonDetails person={person} />;
};

export const Route = createFileRoute("/_layout/people/$id")({
  component: RouteComponent,
  params: {
    parse: (params) => v.parse(PathParamsSchema, params),
  },
  loader: async ({ context, params: { id }, preload }) => {
    const data = await context.queryClient.query({
      ...personDetailsOptions(id),
      staleTime: "static",
    });

    // A hover preload would spend rate-limited Wikidata requests on a page nobody opened.
    if (!preload) {
      void prefetchExternalLinks(
        context.queryClient,
        personExternalOptions(id),
      ).catch(noop);
    }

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
