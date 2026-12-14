import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { isTruthy } from "remeda";

import { ListPageSkeleton } from "@/components/shared/list-page-skeleton";
import { ListPagination } from "@/components/shared/list-pagination";
import { TVShowList } from "@/components/tv/tv-show-list";
import { site } from "@/config/site";
import { tvOnTheAirOptions } from "@/data/tv/on-the-air.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";
import { PaginationSchema } from "@/schemas/pagination";

const RoutePending = () => (
  <ListPageSkeleton title={site.pages.onTheAir.tvShows.title} />
);

const RouteComponent = () => {
  const search = Route.useSearch();
  const { data: tvShows } = useSuspenseQuery(tvOnTheAirOptions(search));

  return (
    <div className="flex flex-col gap-4">
      <TVShowList
        title={site.pages.onTheAir.tvShows.title}
        tvShows={orEmpty(tvShows.results).filter(hasId)}
      />
      {isTruthy(tvShows.page) && isTruthy(tvShows.total_pages) ? (
        <ListPagination page={tvShows.page} totalPages={tvShows.total_pages} />
      ) : null}
    </div>
  );
};

export const Route = createFileRoute("/_layout/tv-shows/on-the-air")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  validateSearch: PaginationSchema,
  loaderDeps: ({ search: { page } }) => ({ page }),
  loader: async ({ context, deps }) => {
    await context.queryClient.query({
      ...tvOnTheAirOptions(deps),
      staleTime: "static",
    });
  },
  head: () => ({
    meta: seo({
      description: site.pages.onTheAir.tvShows.description,
      title: `${site.pages.onTheAir.tvShows.title} | ${site.title}`,
    }),
  }),
});
