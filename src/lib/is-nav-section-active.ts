import type { NavSection } from "@/config/nav";

/**
 * True when `pathname` is one of the section's lists or a page under its prefix (segment boundary).
 * Case-insensitive, like the router's route matching.
 */
export const isNavSectionActive = (pathname: string, section: NavSection) => {
  const path = pathname.toLowerCase().replace(/(?<=.)\/$/u, "");

  return (
    path.startsWith(`${section.prefix}/`) ||
    section.lists.some((list) => list.to === path)
  );
};
