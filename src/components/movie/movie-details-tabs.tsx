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
    label: "Providers",
    pathname: (movieId: number) => `/movies/${movieId}/watch`,
    to: "/movies/$id/watch" as const,
    value: "providers",
  },
  {
    label: "Credits",
    pathname: (movieId: number) => `/movies/${movieId}/credits`,
    to: "/movies/$id/credits" as const,
    value: "credits",
  },
  {
    label: "Recommendations",
    pathname: (movieId: number) => `/movies/${movieId}/recommendations`,
    to: "/movies/$id/recommendations" as const,
    value: "recommendations",
  },
  {
    label: "Similar",
    pathname: (movieId: number) => `/movies/${movieId}/similar`,
    to: "/movies/$id/similar" as const,
    value: "similar",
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

      const match = movieDetailTabs.find(
        (tab) => pathname === tab.pathname(id),
      );

      return match?.value;
    },
  });

  return (
    <Tabs value={tabValue ?? null}>
      <TabsList className="w-full [scrollbar-width:none] justify-start overflow-x-auto overflow-y-hidden md:w-auto md:justify-center [&::-webkit-scrollbar]:hidden">
        {movieDetailTabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            nativeButton={false}
            ref={tab.value === tabValue ? scrollTabIntoStrip : undefined}
            render={<Link params={{ id }} resetScroll={false} to={tab.to} />}
            value={tab.value}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};
