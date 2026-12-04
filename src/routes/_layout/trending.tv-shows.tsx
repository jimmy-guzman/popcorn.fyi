import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { TVShowList } from "@/components/tv/tv-show-list";
import { site } from "@/config/site";
import { trendingTVOptions } from "@/data/tv/trending.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_layout/trending/tv-shows")({
  component: RouteComponent,
  loader: async ({ context }) => {
    await context.queryClient.query({
      ...trendingTVOptions(),
      staleTime: "static",
    });
  },
  head: () => {
    return {
      meta: seo({
        title: `${site.pages.trending.tvShows.title} | ${site.title}`,
      }),
    };
  },
});

function RouteComponent() {
  const { data: tvShows } = useSuspenseQuery(trendingTVOptions());

  return (
    <TVShowList
      description={site.pages.trending.tvShows.description}
      title={site.pages.trending.tvShows.title}
      tvShows={orEmpty(tvShows.results).filter(hasId)}
    />
  );
}
