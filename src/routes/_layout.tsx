import type { ErrorComponentProps } from "@tanstack/react-router";
import { createFileRoute, Outlet } from "@tanstack/react-router";

import { Error } from "@/components/shared/error";
import { NotFound } from "@/components/shared/not-found";
import { SiteLayout } from "@/components/site/site-layout";

const LayoutComponent = () => (
  <SiteLayout>
    <Outlet />
  </SiteLayout>
);

const LayoutError = (props: ErrorComponentProps) => (
  <main className="p-4">
    <Error {...props} />
  </main>
);

export const Route = createFileRoute("/_layout")({
  component: LayoutComponent,
  errorComponent: LayoutError,
  notFoundComponent: NotFound,
});
