import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { isTruthy } from "remeda";

import { PeopleList } from "@/components/people/people-list";
import { ListPageSkeleton } from "@/components/shared/list-page-skeleton";
import { ListPagination } from "@/components/shared/list-pagination";
import { site } from "@/config/site";
import { peoplePopularOptions } from "@/data/people/popular.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";
import { PaginationSchema } from "@/schemas/pagination";

const RoutePending = () => (
  <ListPageSkeleton title={site.pages.popular.people.title} />
);

const RouteComponent = () => {
  const search = Route.useSearch();
  const { data: people } = useSuspenseQuery(peoplePopularOptions(search));

  return (
    <div className="flex flex-col gap-4">
      <PeopleList
        people={orEmpty(people.results).filter(hasId)}
        title={site.pages.popular.people.title}
      />
      {isTruthy(people.page) && isTruthy(people.total_pages) ? (
        <ListPagination page={people.page} totalPages={people.total_pages} />
      ) : null}
    </div>
  );
};

export const Route = createFileRoute("/_layout/people/popular")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  validateSearch: PaginationSchema,
  loaderDeps: ({ search: { page } }) => ({ page }),
  loader: async ({ context, deps }) => {
    await context.queryClient.query({
      ...peoplePopularOptions(deps),
      staleTime: "static",
    });
  },
  head: () => ({
    meta: seo({
      description: site.pages.popular.people.description,
      title: `${site.pages.popular.people.title} | ${site.title}`,
    }),
  }),
});
