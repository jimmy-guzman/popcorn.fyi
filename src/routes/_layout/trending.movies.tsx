import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { MovieList } from "@/components/movie/movie-list";
import { ListPageSkeleton } from "@/components/shared/list-page-skeleton";
import { site } from "@/config/site";
import { trendingMoviesOptions } from "@/data/movie/trending.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";

const RoutePending = () => (
  <ListPageSkeleton title={site.pages.trending.movies.title} />
);

const RouteComponent = () => {
  const { data: movies } = useSuspenseQuery(trendingMoviesOptions());

  return (
    <MovieList
      movies={orEmpty(movies.results).filter(hasId)}
      title={site.pages.trending.movies.title}
    />
  );
};

export const Route = createFileRoute("/_layout/trending/movies")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  loader: async ({ context }) => {
    await context.queryClient.query({
      ...trendingMoviesOptions(),
      staleTime: "static",
    });
  },
  head: () => ({
    meta: seo({
      description: site.pages.trending.movies.description,
      title: `${site.pages.trending.movies.title} | ${site.title}`,
    }),
  }),
});
