import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { isTruthy } from "remeda";

import { MovieList } from "@/components/movie/movie-list";
import { ListPageSkeleton } from "@/components/shared/list-page-skeleton";
import { ListPagination } from "@/components/shared/list-pagination";
import { site } from "@/config/site";
import { moviesTopRatedOptions } from "@/data/movie/top-rated.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";
import { PaginationSchema } from "@/schemas/pagination";

const RoutePending = () => (
  <ListPageSkeleton title={site.pages.topRated.movies.title} />
);

const RouteComponent = () => {
  const search = Route.useSearch();
  const { data: movies } = useSuspenseQuery(moviesTopRatedOptions(search));

  return (
    <div className="flex flex-col gap-4">
      <MovieList
        movies={orEmpty(movies.results).filter(hasId)}
        title={site.pages.topRated.movies.title}
      />
      {isTruthy(movies.page) && isTruthy(movies.total_pages) ? (
        <ListPagination page={movies.page} totalPages={movies.total_pages} />
      ) : null}
    </div>
  );
};

export const Route = createFileRoute("/_layout/movies/top-rated")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  validateSearch: PaginationSchema,
  loaderDeps: ({ search: { page } }) => ({ page }),
  loader: async ({ context, deps }) => {
    await context.queryClient.query({
      ...moviesTopRatedOptions(deps),
      staleTime: "static",
    });
  },
  head: () => ({
    meta: seo({
      description: site.pages.topRated.movies.description,
      title: `${site.pages.topRated.movies.title} | ${site.title}`,
    }),
  }),
});
