import { noop, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { TVShowDetails } from "@/components/tv/tv-show-details";
import { site } from "@/config/site";
import { tvRatingsOptions } from "@/data/ratings";
import { tvDetailsOptions } from "@/data/tv/details";
import { tvExternalOptions } from "@/data/tv/details.external";
import { wikipediaOptions } from "@/data/wikipedia";
import { seo } from "@/lib/seo";
import { tmdbImageUrl } from "@/lib/tmdb-images";
import { PathParamsSchema } from "@/schemas/path-params";

const RouteComponent = () => {
  const { id } = Route.useParams();
  const { data: tvShow } = useSuspenseQuery(tvDetailsOptions(id));

  return <TVShowDetails tvShow={tvShow} />;
};

export const Route = createFileRoute("/_layout/tv-shows/$id")({
  component: RouteComponent,
  params: {
    parse: (params) => v.parse(PathParamsSchema, params),
  },
  loader: async ({ context, params: { id }, preload }) => {
    const data = await context.queryClient.query({
      ...tvDetailsOptions(id),
      staleTime: "static",
    });

    // A hover preload would spend rate-limited MDBList and Wikidata requests on a page nobody opened.
    if (!preload) {
      void context.queryClient
        .query(tvExternalOptions(id))
        .then(async ({ wikidata_id: wikidataId }) =>
          isTruthy(wikidataId)
            ? await context.queryClient.query(wikipediaOptions(wikidataId))
            : null,
        )
        .catch(noop);
      void context.queryClient.query(tvRatingsOptions(id)).catch(noop);
    }

    return {
      seo: {
        image: isTruthy(data.poster_path)
          ? tmdbImageUrl(data.poster_path)
          : undefined,
        title: isTruthy(data.name)
          ? `${data.name} | TV Shows | ${site.title}`
          : `TV Shows | ${site.title}`,
      },
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? seo(loaderData.seo) : undefined,
  }),
});
