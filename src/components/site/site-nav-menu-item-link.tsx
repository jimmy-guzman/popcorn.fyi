import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "cn";

import { buttonVariants } from "@/components/ui/button";
import type { SingleNavItem } from "@/config/nav";
import { isNavSectionActive } from "@/lib/is-nav-section-active";

export const SiteNavMenuItemLink = ({ item }: { item: SingleNavItem }) => {
  const { pathname } = useLocation();
  const Icon = item.icon;

  return (
    <Link
      className={cn(
        buttonVariants({
          variant: isNavSectionActive(pathname, item.to)
            ? "secondary"
            : "ghost",
        }),
        "h-auto min-w-0 justify-start",
      )}
      to={item.to}
    >
      <Icon aria-hidden data-icon="inline-start" /> {item.title}
    </Link>
  );
};
