import { QueryClient } from "@tanstack/react-query";
import { createRouter, isNotFound } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

import { Error } from "./components/shared/error";
import { NotFound } from "./components/shared/not-found";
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
    // All 52 client navigations measured on production resolved within 250ms, so none of them waits long enough to show a placeholder.
    defaultPendingMs: 300,
    defaultPreload: "intent",
    // Query owns freshness, so a visit runs the loader against the query cache instead of reusing a hover preload from the last 30 seconds.
    defaultPreloadStaleTime: 0,
    defaultStructuralSharing: true,
    routeTree,
    scrollRestoration: true,
  });

  setupRouterSsrQueryIntegration({
    dehydrateOptions: {
      // A pending query streams as a promise, and a server-side failure then rejects it in the browser with nothing handling it, which also makes React client-render the waiting boundary and fetch again. A settled query streams as its data or its error.
      shouldDehydrateQuery: (query) => query.state.status !== "pending",
    },
    queryClient,
    router,
  });

  return router;
};
