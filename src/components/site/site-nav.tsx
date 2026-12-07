import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "cn";
import { PopcornIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { sections } from "@/config/nav";
import { site } from "@/config/site";
import { isNavSectionActive } from "@/lib/is-nav-section-active";

import { SiteSearch } from "./site-search";
import { ThemeToggle } from "./theme-toggle";

export const SiteNav = () => {
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="container mx-auto flex h-14 items-center gap-1 px-4 md:gap-4">
        <Link
          aria-label={site.title}
          className="touch-target flex shrink-0 items-center gap-2 rounded-sm font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring"
          to="/"
        >
          <PopcornIcon aria-hidden className="size-5" />
          <span aria-hidden className="hidden md:inline">
            {site.title}
          </span>
        </Link>
        <nav aria-label="Main" className="flex items-center">
          {sections.map((section) => {
            const isActive = isNavSectionActive(pathname, section);

            return (
              <Link
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "touch-target",
                  !isActive && "text-muted-foreground",
                )}
                key={section.prefix}
                to={section.lists[0].to}
              >
                {section.title}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <SiteSearch />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
