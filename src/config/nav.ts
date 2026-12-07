import type { FileRoutesByTo } from "@/routeTree.gen";

interface NavList {
  title: string;
  to: keyof FileRoutesByTo;
}

export interface NavSection {
  /** The lists of the section. The first one is where the section's link goes. */
  lists: [NavList, ...NavList[]];
  /** Path prefix of the section's detail pages. */
  prefix: string;
  title: string;
}

export const sections = [
  {
    lists: [
      { title: "Discover", to: "/movies/discover" },
      { title: "Trending", to: "/trending/movies" },
      { title: "Popular", to: "/movies/popular" },
      { title: "Top rated", to: "/movies/top-rated" },
      { title: "Now playing", to: "/movies/now-playing" },
      { title: "Upcoming", to: "/movies/upcoming" },
    ],
    prefix: "/movies",
    title: "Movies",
  },
  {
    lists: [
      { title: "Discover", to: "/tv-shows/discover" },
      { title: "Trending", to: "/trending/tv-shows" },
      { title: "Popular", to: "/tv-shows/popular" },
      { title: "Top rated", to: "/tv-shows/top-rated" },
      { title: "Airing today", to: "/tv-shows/airing-today" },
      { title: "On the air", to: "/tv-shows/on-the-air" },
    ],
    prefix: "/tv-shows",
    title: "TV shows",
  },
  {
    lists: [
      { title: "Popular", to: "/people/popular" },
      { title: "Trending", to: "/trending/people" },
    ],
    prefix: "/people",
    title: "People",
  },
] satisfies NavSection[];
