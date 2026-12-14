import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet } from "@tanstack/react-router";

import { ChildRoutePending } from "@/components/shared/child-route-pending";
import { TvDiscoverFilters } from "@/components/tv/discover-filters";
import { Skeleton } from "@/components/ui/skeleton";
import { site } from "@/config/site";
import { languagesOptions } from "@/data/languages.list";
import { regionsOptions } from "@/data/regions.list";
import { DiscoverSchema } from "@/data/tv/discover.list";
import { tvGenresOptions } from "@/data/tv/genres.list";
import { tvProvidersOptions } from "@/data/tv/providers.list";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";

const filterSlots = Array.from({ length: 5 }, (_, index) => index);

const RoutePending = () => (
  <div className="flex flex-col gap-4">
    <h1 className="text-2xl font-semibold tracking-tight text-balance">
      {site.pages.discover.tvShows.title}
    </h1>
    <div className="flex gap-2 py-2">
      {filterSlots.map((slot) => (
        <Skeleton className="h-8 w-24" key={slot} />
      ))}
    </div>
    <ChildRoutePending />
  </div>
);

const RouteComponent = () => {
  const { data: genres } = useSuspenseQuery(tvGenresOptions());
  const { data: providers } = useSuspenseQuery(tvProvidersOptions());
  const { data: regions } = useSuspenseQuery(regionsOptions());
  const { data: languages } = useSuspenseQuery(languagesOptions());

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight text-balance">
        {site.pages.discover.tvShows.title}
      </h1>
      <TvDiscoverFilters
        genres={genres.filter(hasId)}
        languages={languages}
        providers={providers}
        regions={regions}
      />
      <Outlet />
    </div>
  );
};

export const Route = createFileRoute("/_layout/tv-shows/discover/_layout")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  validateSearch: DiscoverSchema,
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.query({ ...tvGenresOptions(), staleTime: "static" }),
      context.queryClient.query({
        ...tvProvidersOptions(),
        staleTime: "static",
      }),
      context.queryClient.query({ ...regionsOptions(), staleTime: "static" }),
      context.queryClient.query({ ...languagesOptions(), staleTime: "static" }),
    ]);
  },
  head: () => ({
    meta: seo({
      description: site.pages.discover.tvShows.description,
      title: `${site.pages.discover.tvShows.title} | ${site.title}`,
    }),
  }),
});
