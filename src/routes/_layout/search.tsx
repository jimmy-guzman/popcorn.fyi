import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useDeferredValue } from "react";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { SearchField } from "@/components/search/search-field";
import { SearchList } from "@/components/search/search-list";
import { ListContentSkeleton } from "@/components/shared/list-content-skeleton";
import { ListPagination } from "@/components/shared/list-pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { site } from "@/config/site";
import { searchOptions } from "@/data/search.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";
import { SearchSchema } from "@/schemas/search";

const RoutePending = () => (
  <div className="flex flex-col gap-6">
    <h1 className="text-2xl font-semibold tracking-tight text-balance">
      Search
    </h1>
    <Skeleton className="h-9 w-full max-w-xl" />
    <ListContentSkeleton />
  </div>
);

const RouteComponent = () => {
  const search = Route.useSearch();
  // The page keeps the last results while the next ones load. A suspended page would hide the field and drop its focus mid-word.
  const answered = useDeferredValue(search);
  const { data } = useSuspenseQuery(searchOptions(answered));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight text-balance">
        Search
      </h1>
      <SearchField query={search.q} />
      <SearchList
        query={answered.q}
        results={orEmpty(data.results).filter(hasId)}
      />
      {answered.q === search.q &&
      answered.page === search.page &&
      isTruthy(data.page) &&
      isTruthy(data.total_pages) &&
      (data.page > 1 || data.total_pages > 1) ? (
        <ListPagination page={data.page} totalPages={data.total_pages} />
      ) : null}
    </div>
  );
};

export const Route = createFileRoute("/_layout/search")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  validateSearch: SearchSchema,
  // No loaderDeps: a new query must not put the page into a pending state, which would hide the field while the visitor types. The component fetches every query after the first.
  loader: async ({ context, location }) => {
    await context.queryClient.query({
      ...searchOptions(v.parse(SearchSchema, location.search)),
      staleTime: "static",
    });
  },
  head: ({ match }) => ({
    meta: seo({
      title: match.search.q
        ? `Search results for "${match.search.q}" | ${site.title}`
        : `Search | ${site.title}`,
    }),
  }),
});
