import { Link } from "@tanstack/react-router";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface PersonDetailsTabsProps {
  id: number;
  /** The tab of the page on screen, or `null` when none is. */
  value: "credits" | "images" | "known-for" | null;
}

export const PersonDetailsTabs = ({ id, value }: PersonDetailsTabsProps) => (
  <Tabs value={value}>
    <div className="max-sm:mask-r-from-90%">
      <TabsList
        className="no-scrollbar max-w-full justify-start overflow-x-auto overflow-y-hidden"
        variant="line"
      >
        <TabsTrigger
          nativeButton={false}
          render={<Link params={{ id }} to="/people/$id" />}
          value="known-for"
        >
          Known for
        </TabsTrigger>
        <TabsTrigger
          nativeButton={false}
          render={<Link params={{ id }} to="/people/$id/credits" />}
          value="credits"
        >
          Credits
        </TabsTrigger>
        <TabsTrigger
          nativeButton={false}
          render={<Link params={{ id }} to="/people/$id/images" />}
          value="images"
        >
          Images
        </TabsTrigger>
        <span aria-hidden className="hidden w-12 shrink-0 max-sm:block" />
      </TabsList>
    </div>
  </Tabs>
);
