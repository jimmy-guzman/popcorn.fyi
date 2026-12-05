import { setTimeout as sleep } from "node:timers/promises";

import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

import { SearchSchema } from "@/schemas/search";

import { SiteNavSearchInput } from "./site-nav-search-input";

const SEARCH_LOAD_MS = 200;
const SEARCH_DEBOUNCE_MS = 500;

const renderAt = async (initialEntry: string) => {
  const rootRoute = createRootRoute({
    component: () => (
      <>
        <SiteNavSearchInput />
        <Outlet />
      </>
    ),
  });

  const layoutRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: "_layout",
  });

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
    routeTree: rootRoute.addChildren([
      layoutRoute.addChildren([
        createRoute({ getParentRoute: () => layoutRoute, path: "/" }),
        createRoute({
          getParentRoute: () => layoutRoute,
          loader: async () => {
            await sleep(SEARCH_LOAD_MS);
          },
          path: "/search",
          validateSearch: SearchSchema,
        }),
      ]),
    ]),
  });

  await act(async () => {
    await router.load();
    render(<RouterProvider router={router} />);
  });

  return { router, user: userEvent.setup() };
};

describe(SiteNavSearchInput, () => {
  it("should keep the page when opening a search link", async () => {
    const { router } = await renderAt("/search?q=marvel&page=2");

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        page: 2,
        q: "marvel",
      });
    });
  });

  it("should keep the page when opening a numeric search link", async () => {
    const { router } = await renderAt("/search?q=1917&page=2");

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({ page: 2 });
    });
  });

  it("should leave search with one step back after refining the query", async () => {
    const { router, user } = await renderAt("/");
    const input = screen.getByRole("searchbox");

    await user.type(input, "dune");
    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({ q: "dune" });
    });

    await user.type(input, " part");
    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({ q: "dune part" });
    });

    act(() => {
      router.history.back();
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/");
    });
  });

  it("should clear the query after leaving search", async () => {
    const { router } = await renderAt("/search?q=dune");

    expect(screen.getByRole("searchbox")).toHaveValue("dune");

    await act(async () => {
      await router.navigate({ to: "/" });
    });

    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("should restore the query after going back to search", async () => {
    const { router } = await renderAt("/search?q=dune");

    await act(async () => {
      await router.navigate({ to: "/" });
    });
    act(() => {
      router.history.back();
    });

    await waitFor(() => {
      expect(screen.getByRole("searchbox")).toHaveValue("dune");
    });
  });

  it("should leave search with one step back after pressing enter", async () => {
    const { router, user } = await renderAt("/");
    const input = screen.getByRole("searchbox");

    await user.type(input, "dune");
    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({ q: "dune" });
    });

    await user.type(input, " part{Enter}");
    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({ q: "dune part" });
    });

    act(() => {
      router.history.back();
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/");
    });
  });

  it("should stay put when pressing enter on an empty query", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    onTestFinished(() => {
      vi.useRealTimers();
    });
    const { router, user } = await renderAt("/");

    await user.type(screen.getByRole("searchbox"), "{Enter}");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS);
    });

    expect(router.latestLocation.pathname).toBe("/");
  });

  it("should stay put when typing only spaces", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    onTestFinished(() => {
      vi.useRealTimers();
    });
    const { router, user } = await renderAt("/");

    await user.type(screen.getByRole("searchbox"), "   {Enter}");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS);
    });

    expect(router.latestLocation.pathname).toBe("/");
  });

  it("should not search on enter while composing", async () => {
    const { router } = await renderAt("/");
    const input = screen.getByRole("searchbox");

    fireEvent.change(input, { target: { value: "kimi" } });
    fireEvent.keyDown(input, { isComposing: true, key: "Enter" });

    expect(router.state.location.pathname).toBe("/");
  });
});
