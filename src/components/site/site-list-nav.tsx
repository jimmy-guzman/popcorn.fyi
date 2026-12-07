import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "cn";

import { buttonVariants } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { sections } from "@/config/nav";

/** On a phone the row is wider than the screen, and the current list can start out of view. */
const scrollIntoRow = (link: HTMLAnchorElement | null) => {
  link?.scrollIntoView({ block: "nearest", inline: "center" });
};

/**
 * The lists of the section the current page belongs to, shown on list pages
 * only. A detail page has its own navigation.
 */
export const SiteListNav = () => {
  const { pathname } = useLocation();
  const path = pathname.toLowerCase().replace(/(?<=.)\/$/u, "");

  const section = sections.find(({ lists }) =>
    lists.some((list) => list.to === path),
  );

  if (!section) {
    return null;
  }

  return (
    // The fade marks the cut-off edge as scrollable. The padding at the end lets the last link scroll clear of it.
    <div className="-mx-4 mb-4 max-sm:mask-r-from-90%">
      <ScrollArea>
        <nav
          aria-label={`${section.title} lists`}
          className="flex w-max gap-1 px-4 py-2 max-sm:pr-12"
        >
          {section.lists.map((list) => {
            const isActive = list.to === path;

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  buttonVariants({
                    size: "sm",
                    variant: isActive ? "secondary" : "ghost",
                  }),
                  "touch-target",
                  !isActive && "text-muted-foreground",
                )}
                key={list.to}
                ref={isActive ? scrollIntoRow : undefined}
                to={list.to}
              >
                {list.title}
              </Link>
            );
          })}
        </nav>
        <ScrollBar className="hidden" orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};
