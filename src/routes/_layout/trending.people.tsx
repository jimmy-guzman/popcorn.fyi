import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PeopleList } from "@/components/people/people-list";
import { ListPageSkeleton } from "@/components/shared/list-page-skeleton";
import { site } from "@/config/site";
import { trendingPeopleOptions } from "@/data/people/trending.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";

const RoutePending = () => (
  <ListPageSkeleton title={site.pages.trending.people.title} />
);

const RouteComponent = () => {
  const { data: people } = useSuspenseQuery(trendingPeopleOptions());

  return (
    <PeopleList
      people={orEmpty(people.results).filter(hasId)}
      title={site.pages.trending.people.title}
    />
  );
};

export const Route = createFileRoute("/_layout/trending/people")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  loader: async ({ context }) => {
    await context.queryClient.query({
      ...trendingPeopleOptions(),
      staleTime: "static",
    });
  },
  head: () => ({
    meta: seo({
      description: site.pages.trending.people.description,
      title: `${site.pages.trending.people.title} | ${site.title}`,
    }),
  }),
});
