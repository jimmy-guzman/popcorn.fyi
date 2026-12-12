import { QueryClient } from "@tanstack/react-query";
import { createRouter, isNotFound } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

import { Error } from "./components/shared/error";
import { NotFound } from "./components/shared/not-found";
import { Skeleton } from "./components/ui/skeleton";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => failureCount < 1 && !isNotFound(error),
        staleTime: 300_000,
      },
    },
  });

  const router = createRouter({
    context: { queryClient },
    defaultErrorComponent: Error,
    defaultNotFoundComponent: NotFound,
    defaultPendingComponent: () => <Skeleton className="h-svh w-full" />,
    defaultPendingMs: 0,
    defaultPreload: "intent",
    // Query owns freshness, so a visit runs the loader against the query cache instead of reusing a hover preload from the last 30 seconds.
    defaultPreloadStaleTime: 0,
    defaultStructuralSharing: true,
    routeTree,
    scrollRestoration: true,
  });

  setupRouterSsrQueryIntegration({ queryClient, router });

  return router;
};
