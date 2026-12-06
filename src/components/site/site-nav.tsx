import { Link } from "@tanstack/react-router";
import { PopcornIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { topNav } from "@/config/nav";
import { site } from "@/config/site";

import { SiteNavDesktop } from "./site-nav-desktop";
import { SiteNavMobileMenu } from "./site-nav-mobile-menu";
import { SiteNavSearchInput } from "./site-nav-search-input";
import { ThemeToggle } from "./theme-toggle";

export const SiteNav = () => (
  <nav className="sticky top-0 z-50 w-full border-b border-border bg-background">
    <div className="container mx-auto flex min-w-0 flex-nowrap items-center justify-between gap-3 px-4 py-2">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Link
          aria-label={site.title}
          className={buttonVariants({ size: "icon", variant: "ghost" })}
          to="/"
        >
          <PopcornIcon aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <SiteNavDesktop items={topNav} />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <SiteNavSearchInput />
        <ThemeToggle />
        <SiteNavMobileMenu items={topNav} />
      </div>
    </div>
  </nav>
);
