import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { isTruthy } from "remeda";

import { MovieList } from "@/components/movie/movie-list";
import { ListPageSkeleton } from "@/components/shared/list-page-skeleton";
import { ListPagination } from "@/components/shared/list-pagination";
import { site } from "@/config/site";
import { moviesPopularOptions } from "@/data/movie/popular.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";
import { PaginationSchema } from "@/schemas/pagination";

const RoutePending = () => (
  <ListPageSkeleton title={site.pages.popular.movies.title} />
);

const RouteComponent = () => {
  const search = Route.useSearch();
  const { data: movies } = useSuspenseQuery(moviesPopularOptions(search));

  return (
    <div className="flex flex-col gap-4">
      <MovieList
        movies={orEmpty(movies.results).filter(hasId)}
        title={site.pages.popular.movies.title}
      />
      {isTruthy(movies.page) && isTruthy(movies.total_pages) ? (
        <ListPagination page={movies.page} totalPages={movies.total_pages} />
      ) : null}
    </div>
  );
};

export const Route = createFileRoute("/_layout/movies/popular")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  validateSearch: PaginationSchema,
  loaderDeps: ({ search: { page } }) => ({ page }),
  loader: async ({ context, deps }) => {
    await context.queryClient.query({
      ...moviesPopularOptions(deps),
      staleTime: "static",
    });
  },
  head: () => ({
    meta: seo({
      description: site.pages.popular.movies.description,
      title: `${site.pages.popular.movies.title} | ${site.title}`,
    }),
  }),
});
