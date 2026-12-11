import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AnyValidator } from "@tanstack/react-router";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { RenderOptions } from "@testing-library/react";
import { act, cleanup, render } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ReactElement, ReactNode } from "react";
import { isValidElement, useMemo } from "react";
import { afterEach } from "vitest";

import type { FileRoutesById } from "@/routeTree.gen";

afterEach(() => {
  cleanup();
  // The chat keeps its conversation in tab storage, which outlives a render.
  sessionStorage.clear();
});

interface WrapperProps {
  children: ReactNode;
  initialEntries: string[];
  path: keyof FileRoutesById;
  queryData?: [key: unknown[], data: unknown][];
  /** Match production route `validateSearch` so `useSearch` / `navigate` behave like the app. */
  validateSearch?: AnyValidator;
}

const Wrapper = ({
  children,
  initialEntries,
  path,
  queryData,
  validateSearch,
}: WrapperProps) => {
  const { queryClient, router } = useMemo(() => {
    const client = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    if (queryData) {
      for (const [key, data] of queryData) {
        client.setQueryData(key, data);
      }
    }

    const rootRoute = createRootRoute();

    const testingRoute = createRoute({
      getParentRoute: () => rootRoute,
      path,
      validateSearch,
      component: () => (isValidElement(children) ? children : null),
    });

    return {
      queryClient: client,
      router: createRouter({
        context: { queryClient: client },
        history: createMemoryHistory({ initialEntries }),
        routeTree: rootRoute.addChildren([testingRoute]),
      }),
    };
  }, [children, initialEntries, path, queryData, validateSearch]);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};

const customRender = async (
  ui: ReactElement,
  {
    path = "/_layout",
    initialEntries = [path],
    queryData = [],
    validateSearch,
    ...options
  }: Omit<RenderOptions, "wrapper"> & Partial<WrapperProps> = {},
) => {
  // oxlint-disable-next-line require-await -- prevents was not wrapped in act(...).
  const result = await act(async () =>
    render(ui, {
      wrapper: ({ children }) => (
        <Wrapper
          initialEntries={initialEntries}
          path={path}
          queryData={queryData}
          validateSearch={validateSearch}
        >
          {children}
        </Wrapper>
      ),
      ...options,
    }),
  );

  return {
    user: userEvent.setup(),
    ...result,
  };
};

export { screen, waitFor } from "@testing-library/react";

export { customRender as render };
