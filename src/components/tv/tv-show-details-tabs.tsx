import { Link, useRouterState } from "@tanstack/react-router";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

interface TvShowDetailsTabsProps {
  id: number;
}

export const TvShowDetailsTabs = ({ id }: TvShowDetailsTabsProps) => {
  const tabValue = useRouterState({
    select: (s) => {
      const pathname =
        s.location.pathname.replace(/\/$/u, "") || s.location.pathname;

      const base = `/tv-shows/${id}`;

      // The trailer dialog opens over the overview, so the overview's tab stays selected under it.
      if (
        s.matches.some(
          (match) => match.routeId === "/_layout/tv-shows/$id/_overview",
        )
      ) {
        return "overview";
      }

      if (pathname === `${base}/credits`) {
        return "credits";
      }

      if (pathname === `${base}/recommendations`) {
        return "recommendations";
      }

      if (pathname.startsWith(`${base}/seasons`)) {
        return "seasons";
      }

      if (pathname === `${base}/images`) {
        return "images";
      }

      if (pathname === `${base}/videos`) {
        return "videos";
      }

      return null;
    },
  });

  const scrollRefFor = (value: string) =>
    value === tabValue ? scrollTabIntoStrip : undefined;

  return (
    <Tabs value={tabValue}>
      <div className="max-sm:mask-r-from-90%">
        <TabsList
          className="no-scrollbar max-w-full justify-start overflow-x-auto overflow-y-hidden"
          variant="line"
        >
          <TabsTrigger
            nativeButton={false}
            ref={scrollRefFor("overview")}
            render={<Link params={{ id }} to="/tv-shows/$id" />}
            value="overview"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            nativeButton={false}
            ref={scrollRefFor("credits")}
            render={<Link params={{ id }} to="/tv-shows/$id/credits" />}
            value="credits"
          >
            Credits
          </TabsTrigger>
          <TabsTrigger
            nativeButton={false}
            ref={scrollRefFor("seasons")}
            render={<Link params={{ id }} to="/tv-shows/$id/seasons" />}
            value="seasons"
          >
            Seasons
          </TabsTrigger>
          <TabsTrigger
            nativeButton={false}
            ref={scrollRefFor("recommendations")}
            render={<Link params={{ id }} to="/tv-shows/$id/recommendations" />}
            value="recommendations"
          >
            More like this
          </TabsTrigger>
          <TabsTrigger
            nativeButton={false}
            ref={scrollRefFor("images")}
            render={<Link params={{ id }} to="/tv-shows/$id/images" />}
            value="images"
          >
            Images
          </TabsTrigger>
          <TabsTrigger
            nativeButton={false}
            ref={scrollRefFor("videos")}
            render={<Link params={{ id }} to="/tv-shows/$id/videos" />}
            value="videos"
          >
            Videos
          </TabsTrigger>
          <span aria-hidden className="hidden w-12 shrink-0 max-sm:block" />
        </TabsList>
      </div>
    </Tabs>
  );
};
