import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet } from "@tanstack/react-router";

import { MovieDiscoverFilters } from "@/components/movie/discover-filters";
import { ChildRoutePending } from "@/components/shared/child-route-pending";
import { Skeleton } from "@/components/ui/skeleton";
import { site } from "@/config/site";
import { languagesOptions } from "@/data/languages.list";
import { DiscoverSchema } from "@/data/movie/discover.list";
import { movieGenresOptions } from "@/data/movie/genres.list";
import { movieProvidersOptions } from "@/data/movie/providers.list";
import { regionsOptions } from "@/data/regions.list";
import { hasId } from "@/lib/predicates";
import { seo } from "@/lib/seo";

const filterSlots = Array.from({ length: 5 }, (_, index) => index);

const RoutePending = () => (
  <div className="flex flex-col gap-4">
    <h1 className="text-2xl font-semibold tracking-tight text-balance">
      {site.pages.discover.movies.title}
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
  const { data: genres } = useSuspenseQuery(movieGenresOptions());
  const { data: providers } = useSuspenseQuery(movieProvidersOptions());
  const { data: regions } = useSuspenseQuery(regionsOptions());
  const { data: languages } = useSuspenseQuery(languagesOptions());

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight text-balance">
        {site.pages.discover.movies.title}
      </h1>
      <MovieDiscoverFilters
        genres={genres.filter(hasId)}
        languages={languages}
        providers={providers}
        regions={regions}
      />
      <Outlet />
    </div>
  );
};

export const Route = createFileRoute("/_layout/movies/discover/_layout")({
  component: RouteComponent,
  pendingComponent: RoutePending,
  validateSearch: DiscoverSchema,
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.query({
        ...movieGenresOptions(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...movieProvidersOptions(),
        staleTime: "static",
      }),
      context.queryClient.query({ ...regionsOptions(), staleTime: "static" }),
      context.queryClient.query({ ...languagesOptions(), staleTime: "static" }),
    ]);
  },
  head: () => ({
    meta: seo({
      description: site.pages.discover.movies.description,
      title: `${site.pages.discover.movies.title} | ${site.title}`,
    }),
  }),
});
