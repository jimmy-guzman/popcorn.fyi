import { noop, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import * as v from "valibot";

import { MovieDetails } from "@/components/movie/movie-details";
import { site } from "@/config/site";
import { movieDetailsOptions } from "@/data/movie/details";
import { movieExternalOptions } from "@/data/movie/details.external";
import { seo } from "@/lib/seo";
import { tmdbImageUrl } from "@/lib/tmdb-images";
import { PathParamsSchema } from "@/schemas/path-params";

export const Route = createFileRoute("/_layout/movies/$id")({
  component: RouteComponent,
  params: {
    parse: (params) => {
      return v.parse(PathParamsSchema, params);
    },
  },
  loader: async ({ context, params: { id } }) => {
    const data = await context.queryClient.query({
      ...movieDetailsOptions(id),
      staleTime: "static",
    });

    void context.queryClient.query(movieExternalOptions(id)).catch(noop);

    return {
      seo: {
        image: data.poster_path ? tmdbImageUrl(data.poster_path) : undefined,
        title: data.title
          ? `${data.title} | Movies | ${site.title}`
          : `Movies | ${site.title}`,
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

  const { data: movie } = useSuspenseQuery(movieDetailsOptions(id));

  return <MovieDetails movie={movie} />;
}
