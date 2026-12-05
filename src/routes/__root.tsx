import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  ScriptOnce,
  Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import HolyLoader from "holy-loader";
import type { ReactNode } from "react";

import { NotFound } from "@/components/shared/not-found";
import { SiteLayout } from "@/components/site/site-layout";
import { THEME_STORAGE_KEY } from "@/components/site/theme-toggle";
import { Toaster } from "@/components/ui/toast";
import { site } from "@/config/site";
import { seo } from "@/lib/seo";

import rootCSS from "@/styles/global.css?url";

const applyStoredTheme = `try { document.documentElement.classList.toggle("dark", localStorage.getItem("${THEME_STORAGE_KEY}") !== "light") } catch {}`;

const RootNotFound = () => (
  <SiteLayout>
    <NotFound />
  </SiteLayout>
);

const RootComponent = () => (
  <RootDocument>
    <Outlet />
  </RootDocument>
);

const RootDocument = ({ children }: Readonly<{ children: ReactNode }>) => (
  <html className="dark" lang="en" suppressHydrationWarning>
    <HolyLoader color="var(--primary)" ignoreSearchParams />
    <head>
      <HeadContent />
    </head>
    <body className="bg-background">
      <ScriptOnce>{applyStoredTheme}</ScriptOnce>
      {children}
      <TanStackDevtools
        plugins={[
          {
            name: "TanStack Query",
            render: <ReactQueryDevtoolsPanel />,
          },
          {
            name: "TanStack Router",
            render: <TanStackRouterDevtoolsPanel />,
          },
        ]}
      />
      <Toaster />
      <Analytics />
      <SpeedInsights />
      <Scripts />
    </body>
  </html>
);

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  component: RootComponent,
  notFoundComponent: RootNotFound,
  head: () => ({
    links: [
      {
        as: "font",
        crossOrigin: "anonymous",
        href: "/fonts/departure-mono/DepartureMono-Regular.woff2",
        rel: "preload",
        type: "font/woff2",
      },
      { href: rootCSS, rel: "stylesheet" },
    ],
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      ...seo(site),
    ],
  }),
});
