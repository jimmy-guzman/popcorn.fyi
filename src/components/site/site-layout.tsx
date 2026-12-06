import type { ReactNode } from "react";

import { ScrollTop } from "../shared/scroll-top";
import { SiteFooter } from "./site-footer";
import { SiteNav } from "./site-nav";

export const SiteLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <>
    <SiteNav />
    <main className="container mx-auto min-h-screen p-4 pb-16">{children}</main>
    <SiteFooter />
    <ScrollTop />
  </>
);
