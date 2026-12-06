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

      if (pathname === `${base}/credits`) {
        return "credits";
      }

      if (pathname === `${base}/recommendations`) {
        return "recommendations";
      }

      if (pathname === `${base}/similar`) {
        return "similar";
      }

      if (pathname === `${base}/watch`) {
        return "providers";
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

      if (pathname === base) {
        return "overview";
      }

      return null;
    },
  });

  const scrollRefFor = (value: string) =>
    value === tabValue ? scrollTabIntoStrip : undefined;

  return (
    <Tabs value={tabValue}>
      <TabsList className="w-full [scrollbar-width:none] justify-start overflow-x-auto overflow-y-hidden md:w-auto md:justify-center [&::-webkit-scrollbar]:hidden">
        <TabsTrigger
          nativeButton={false}
          ref={scrollRefFor("overview")}
          render={
            <Link params={{ id }} resetScroll={false} to="/tv-shows/$id" />
          }
          value="overview"
        >
          Overview
        </TabsTrigger>
        <TabsTrigger
          nativeButton={false}
          ref={scrollRefFor("providers")}
          render={
            <Link
              params={{ id }}
              resetScroll={false}
              to="/tv-shows/$id/watch"
            />
          }
          value="providers"
        >
          Providers
        </TabsTrigger>
        <TabsTrigger
          nativeButton={false}
          ref={scrollRefFor("credits")}
          render={
            <Link
              params={{ id }}
              resetScroll={false}
              to="/tv-shows/$id/credits"
            />
          }
          value="credits"
        >
          Credits
        </TabsTrigger>
        <TabsTrigger
          nativeButton={false}
          ref={scrollRefFor("seasons")}
          render={
            <Link
              params={{ id }}
              resetScroll={false}
              to="/tv-shows/$id/seasons"
            />
          }
          value="seasons"
        >
          Seasons
        </TabsTrigger>
        <TabsTrigger
          nativeButton={false}
          ref={scrollRefFor("recommendations")}
          render={
            <Link
              params={{ id }}
              resetScroll={false}
              to="/tv-shows/$id/recommendations"
            />
          }
          value="recommendations"
        >
          Recommendations
        </TabsTrigger>
        <TabsTrigger
          nativeButton={false}
          ref={scrollRefFor("similar")}
          render={
            <Link
              params={{ id }}
              resetScroll={false}
              to="/tv-shows/$id/similar"
            />
          }
          value="similar"
        >
          Similar
        </TabsTrigger>
        <TabsTrigger
          nativeButton={false}
          ref={scrollRefFor("images")}
          render={
            <Link
              params={{ id }}
              resetScroll={false}
              to="/tv-shows/$id/images"
            />
          }
          value="images"
        >
          Images
        </TabsTrigger>
        <TabsTrigger
          nativeButton={false}
          ref={scrollRefFor("videos")}
          render={
            <Link
              params={{ id }}
              resetScroll={false}
              to="/tv-shows/$id/videos"
            />
          }
          value="videos"
        >
          Videos
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
};
