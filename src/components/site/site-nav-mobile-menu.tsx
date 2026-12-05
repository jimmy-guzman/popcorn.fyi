import { MenuIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import type { NavItem } from "@/config/nav";

import { Prose } from "../shared/prose";
import { SiteNavMenuItem } from "./site-nav-menu-item";

export const SiteNavMobileMenu = ({ items }: { items: NavItem[] }) => (
  <Drawer>
    <DrawerTrigger
      render={<Button className="xl:hidden" size="icon-sm" variant="ghost" />}
    >
      <span className="sr-only">Open Navigation Menu</span>
      <MenuIcon aria-hidden />
    </DrawerTrigger>
    <DrawerContent className="items-stretch px-2 pb-4">
      <DrawerHeader>
        <Prose size="sm">
          <DrawerTitle className="text-center">Menu</DrawerTitle>
        </Prose>
        <DrawerDescription className="sr-only">Menu</DrawerDescription>
      </DrawerHeader>
      <ul className="flex w-full flex-col gap-1">
        {items.map((item) => (
          <SiteNavMenuItem item={item} key={item.to} />
        ))}
      </ul>
    </DrawerContent>
  </Drawer>
);
