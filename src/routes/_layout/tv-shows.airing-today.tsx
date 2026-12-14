import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { isTruthy } from "remeda";

import { ListPageSkeleton } from "@/components/shared/list-page-skeleton";
import { ListPagination } from "@/components/shared/list-pagination";
import { TVShowList } from "@/components/tv/tv-show-list";
import { site } from "@/config/site";
import { tvAiringTodayOptions } from "@/data/tv/airing-today.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";
import { PaginationSchema } from "@/schemas/pagination";

const RoutePending = () => (
  <ListPageSkeleton title={site.pages.airingToday.tvShows.title} />
);

const RouteComponent = () => {
  const search = Route.useSearch();
  const { data: tvShows } = useSuspenseQuery(tvAiringTodayOptions(search));

  return (
    <div className="flex flex-col gap-4">
      <TVShowList
        title={site.pages.airingToday.tvShows.title}
        tvShows={orEmpty(tvShows.results).filter(hasId)}
      />
      {isTruthy(tvShows.page) && isTruthy(tvShows.total_pages) ? (
        <ListPagination page={tvShows.page} totalPages={tvShows.total_pages} />
      ) : null}
    </div>
  );
};

export const Route = createFileRoute("/_layout/tv-shows/airing-today")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  validateSearch: PaginationSchema,
  loaderDeps: ({ search: { page } }) => ({ page }),
  loader: async ({ context, deps }) => {
    await context.queryClient.query({
      ...tvAiringTodayOptions(deps),
      staleTime: "static",
    });
  },
  head: () => ({
    meta: seo({
      description: site.pages.airingToday.tvShows.description,
      title: `${site.pages.airingToday.tvShows.title} | ${site.title}`,
    }),
  }),
});
