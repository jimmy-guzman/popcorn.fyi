import type { ReactNode } from "react";

import { ScrollTop } from "../shared/scroll-top";
import { SiteAskPanel } from "./site-ask-panel";
import { SiteAskProvider } from "./site-ask-provider";
import { SiteFooter } from "./site-footer";
import { SiteListNav } from "./site-list-nav";
import { SiteNav } from "./site-nav";

interface SiteLayoutProps {
  children: ReactNode;
  /** Whether the address leads to no page, so Ask has no page to tell the assistant about. */
  isNotFound?: boolean;
}

export const SiteLayout = ({ children, isNotFound }: SiteLayoutProps) => (
  <SiteAskProvider isNotFound={isNotFound}>
    {/* The page is one column and the docked Ask panel the next, so the page narrows when the panel opens. */}
    <div className="min-w-0 flex-1">
      <SiteNav />
      <main className="container mx-auto min-h-screen px-4 pt-6 pb-16">
        <SiteListNav />
        {children}
      </main>
      <SiteFooter />
      <ScrollTop />
    </div>
    <SiteAskPanel />
  </SiteAskProvider>
);
