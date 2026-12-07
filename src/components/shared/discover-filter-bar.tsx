import { SlidersHorizontalIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface DiscoverFilterBarProps {
  /** Builds one control per filter, at the size its container needs. */
  filters: (size: "lg" | "sm") => {
    control: ReactNode;
    isSet: boolean;
    key: string;
  }[];
  /** Present when a filter is set. */
  onClearAll?: () => void;
  /** The sort control, kept apart from the filters. */
  sort: ReactNode;
}

/**
 * The filters above the results. Where they fit they wrap onto as many lines
 * as they need, with the sort held at the top right. A phone has no room for
 * that, so there the row shows the filters that are set, scrolls sideways,
 * and opens the rest in a panel from the bottom of the screen.
 */
export const DiscoverFilterBar = ({
  filters,
  onClearAll,
  sort,
}: DiscoverFilterBarProps) => (
  // The fade marks the cut-off edge as scrollable. The padding at the end lets the last control scroll clear of it.
  <div className="-mx-4 max-sm:mask-r-from-90%">
    <ScrollArea>
      {/* Positioned, so visually hidden text inside a control stays in the scroller instead of widening the page. */}
      <div className="relative flex w-max min-w-full items-center gap-2 px-4 py-2 max-sm:pr-12 sm:w-auto sm:items-start">
        <Drawer>
          <DrawerTrigger
            className="touch-target -order-2 sm:hidden"
            render={<Button size="sm" variant="outline" />}
          >
            <SlidersHorizontalIcon data-icon="inline-start" />
            Filters
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Filters</DrawerTitle>
            </DrawerHeader>
            <div className="flex flex-col gap-2 overflow-y-auto px-4 pb-4">
              {filters("lg").map((filter) => (
                <div className="contents" key={filter.key}>
                  {filter.control}
                </div>
              ))}
            </div>
            <DrawerFooter>
              <DrawerClose render={<Button size="lg" />}>Done</DrawerClose>
              {onClearAll ? (
                <Button onClick={onClearAll} size="lg" variant="ghost">
                  Clear all
                </Button>
              ) : null}
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <div className="contents sm:flex sm:flex-1 sm:flex-wrap sm:gap-2">
          {filters("sm").map((filter) => (
            <div
              className={filter.isSet ? "contents" : "hidden sm:contents"}
              key={filter.key}
            >
              {filter.control}
            </div>
          ))}
          {onClearAll ? (
            <Button
              className="touch-target max-sm:hidden"
              onClick={onClearAll}
              size="sm"
              variant="ghost"
            >
              Clear all
            </Button>
          ) : null}
        </div>
        <div className="max-sm:-order-1">{sort}</div>
      </div>
      <ScrollBar className="hidden" orientation="horizontal" />
    </ScrollArea>
  </div>
);
