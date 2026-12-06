import { noop, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { MovieDetails } from "@/components/movie/movie-details";
import { site } from "@/config/site";
import { movieDetailsOptions } from "@/data/movie/details";
import { movieExternalOptions } from "@/data/movie/details.external";
import { movieRatingsOptions } from "@/data/ratings";
import { wikipediaOptions } from "@/data/wikipedia";
import { seo } from "@/lib/seo";
import { tmdbImageUrl } from "@/lib/tmdb-images";
import { PathParamsSchema } from "@/schemas/path-params";

const RouteComponent = () => {
  const { id } = Route.useParams();

  const { data: movie } = useSuspenseQuery(movieDetailsOptions(id));

  return <MovieDetails movie={movie} />;
};

export const Route = createFileRoute("/_layout/movies/$id")({
  component: RouteComponent,
  params: {
    parse: (params) => v.parse(PathParamsSchema, params),
  },
  loader: async ({ context, params: { id }, preload }) => {
    const data = await context.queryClient.query({
      ...movieDetailsOptions(id),
      staleTime: "static",
    });

    // A hover preload would spend rate-limited MDBList and Wikidata requests on a page nobody opened.
    if (!preload) {
      void context.queryClient
        .query(movieExternalOptions(id))
        .then(async ({ wikidata_id: wikidataId }) =>
          isTruthy(wikidataId)
            ? await context.queryClient.query(wikipediaOptions(wikidataId))
            : null,
        )
        .catch(noop);
      void context.queryClient.query(movieRatingsOptions(id)).catch(noop);
    }

    return {
      seo: {
        image: isTruthy(data.poster_path)
          ? tmdbImageUrl(data.poster_path)
          : undefined,
        title: isTruthy(data.title)
          ? `${data.title} | Movies | ${site.title}`
          : `Movies | ${site.title}`,
      },
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? seo(loaderData.seo) : undefined,
  }),
});
