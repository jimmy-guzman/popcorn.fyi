import { noop, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import * as v from "valibot";

import { TVShowDetails } from "@/components/tv/tv-show-details";
import { site } from "@/config/site";
import { tvDetailsOptions } from "@/data/tv/details";
import { tvExternalOptions } from "@/data/tv/details.external";
import { seo } from "@/lib/seo";
import { tmdbImageUrl } from "@/lib/tmdb-images";
import { PathParamsSchema } from "@/schemas/path-params";

export const Route = createFileRoute("/_layout/tv-shows/$id")({
  component: RouteComponent,
  params: {
    parse: (params) => {
      return v.parse(PathParamsSchema, params);
    },
  },
  loader: async ({ context, params: { id } }) => {
    const data = await context.queryClient.query({
      ...tvDetailsOptions(id),
      staleTime: "static",
    });

    void context.queryClient.query(tvExternalOptions(id)).catch(noop);

    return {
      seo: {
        image: data.poster_path ? tmdbImageUrl(data.poster_path) : undefined,
        title: data.name
          ? `${data.name} | TV Shows | ${site.title}`
          : `TV Shows | ${site.title}`,
      },
    };
  },
  head: ({ loaderData }) => {
    return {
      meta: loaderData ? seo(loaderData.seo) : undefined,
    };
  },
});

function RouteComponent() {
  const { id } = Route.useParams();
  const { data: tvShow } = useSuspenseQuery(tvDetailsOptions(id));

  return <TVShowDetails tvShow={tvShow} />;
}
