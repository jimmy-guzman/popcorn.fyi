import type { ReactNode } from "react";

import { ScrollTop } from "../shared/scroll-top";
import { SiteFooter } from "./site-footer";
import { SiteListNav } from "./site-list-nav";
import { SiteNav } from "./site-nav";

export const SiteLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <>
    <SiteNav />
    <main className="container mx-auto min-h-screen px-4 pt-6 pb-16">
      <SiteListNav />
      {children}
    </main>
    <SiteFooter />
    <ScrollTop />
  </>
);
