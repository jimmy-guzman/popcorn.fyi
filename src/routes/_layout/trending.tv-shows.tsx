import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { ListPageSkeleton } from "@/components/shared/list-page-skeleton";
import { TVShowList } from "@/components/tv/tv-show-list";
import { site } from "@/config/site";
import { trendingTVOptions } from "@/data/tv/trending.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";

const RoutePending = () => (
  <ListPageSkeleton title={site.pages.trending.tvShows.title} />
);

const RouteComponent = () => {
  const { data: tvShows } = useSuspenseQuery(trendingTVOptions());

  return (
    <TVShowList
      title={site.pages.trending.tvShows.title}
      tvShows={orEmpty(tvShows.results).filter(hasId)}
    />
  );
};

export const Route = createFileRoute("/_layout/trending/tv-shows")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  loader: async ({ context }) => {
    await context.queryClient.query({
      ...trendingTVOptions(),
      staleTime: "static",
    });
  },
  head: () => ({
    meta: seo({
      description: site.pages.trending.tvShows.description,
      title: `${site.pages.trending.tvShows.title} | ${site.title}`,
    }),
  }),
});
