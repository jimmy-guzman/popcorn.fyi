import type { ReactNode } from "react";

import { ScrollTop } from "../shared/scroll-top";
import { SiteFooter } from "./site-footer";
import { SiteNav } from "./site-nav";

export const SiteLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <div className="container mx-auto">
    <SiteNav />
    <main className="min-h-screen p-4 pb-16">{children}</main>
    <SiteFooter />
    <ScrollTop />
  </div>
);
