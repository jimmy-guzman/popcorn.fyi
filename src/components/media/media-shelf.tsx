import type { ReactNode } from "react";
import { useId } from "react";

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface MediaShelfProps {
  /** The link to the full list. */
  action?: ReactNode;
  /** One `<li>` per tile. */
  children: ReactNode;
  title: string;
}

/** A titled row of tiles that scrolls sideways. */
export const MediaShelf = ({ action, children, title }: MediaShelfProps) => {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight" id={headingId}>
          {title}
        </h2>
        {action}
      </div>
      <div className="-mx-4 max-sm:mask-r-from-90%">
        <ScrollArea>
          {/* Positioned, so a tile's visually hidden text stays inside the scroller instead of widening the page. */}
          <ul className="relative flex w-max gap-4 px-4 pb-4 *:w-32 *:shrink-0 max-sm:pr-12 sm:*:w-36 lg:*:w-40">
            {children}
          </ul>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>
    </section>
  );
};
