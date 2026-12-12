import { Link, useRouterState } from "@tanstack/react-router";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface MovieDetailsTabsProps {
  id: number;
}

const movieDetailTabs = [
  {
    label: "Overview",
    pathname: (movieId: number) => `/movies/${movieId}`,
    to: "/movies/$id" as const,
    value: "overview",
  },
  {
    label: "Credits",
    pathname: (movieId: number) => `/movies/${movieId}/credits`,
    to: "/movies/$id/credits" as const,
    value: "credits",
  },
  {
    label: "More like this",
    pathname: (movieId: number) => `/movies/${movieId}/recommendations`,
    to: "/movies/$id/recommendations" as const,
    value: "recommendations",
  },
  {
    label: "Images",
    pathname: (movieId: number) => `/movies/${movieId}/images`,
    to: "/movies/$id/images" as const,
    value: "images",
  },
  {
    label: "Videos",
    pathname: (movieId: number) => `/movies/${movieId}/videos`,
    to: "/movies/$id/videos" as const,
    value: "videos",
  },
] as const;

// scrollIntoView also scrolls the page when the tabs sit below the fold, so only the strip scrolls.
const scrollTabIntoStrip = (tab: HTMLElement | null) => {
  const strip = tab?.parentElement;

  if (!tab || !strip) {
    return;
  }

  const tabBox = tab.getBoundingClientRect();
  const stripBox = strip.getBoundingClientRect();

  strip.scrollLeft +=
    Math.min(0, tabBox.left - stripBox.left) +
    Math.max(0, tabBox.right - stripBox.right);
};

export const MovieDetailsTabs = ({ id }: MovieDetailsTabsProps) => {
  const tabValue = useRouterState({
    select: (s) => {
      const pathname =
        s.location.pathname.replace(/\/$/u, "") || s.location.pathname;

      // The trailer dialog opens over the overview, so the overview's tab stays selected under it.
      if (
        s.matches.some(
          (match) => match.routeId === "/_layout/movies/$id/_overview",
        )
      ) {
        return "overview";
      }

      const match = movieDetailTabs.find(
        (tab) => pathname === tab.pathname(id),
      );

      return match?.value;
    },
  });

  return (
    <Tabs value={tabValue ?? null}>
      <div className="max-sm:mask-r-from-90%">
        <TabsList
          className="no-scrollbar max-w-full justify-start overflow-x-auto overflow-y-hidden"
          variant="line"
        >
          {movieDetailTabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              nativeButton={false}
              ref={tab.value === tabValue ? scrollTabIntoStrip : undefined}
              render={<Link params={{ id }} to={tab.to} />}
              value={tab.value}
            >
              {tab.label}
            </TabsTrigger>
          ))}
          <span aria-hidden className="hidden w-12 shrink-0 max-sm:block" />
        </TabsList>
      </div>
    </Tabs>
  );
};
