import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";
import { waitFor } from "@/testing/utils";

import { getRouter } from "./router";

describe(getRouter, () => {
  beforeEach(() => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ result: { id: 1, name: "Title", title: "Title" } }),
      ),
    );
  });

  it("should not prefetch third-party movie data when a movie page is preloaded", async () => {
    const router = getRouter();

    await router.preloadRoute({ to: "/movies/$id", params: { id: 550 } });

    const { queryClient } = router.options.context;

    expect(
      queryClient.getQueryState(["movie", "details", 550, "ratings"]),
    ).toBeUndefined();
    expect(
      queryClient.getQueryState(["movie", "details", 550, "external"]),
    ).toBeUndefined();
  });

  it("should prefetch third-party movie data when a movie page is visited", async () => {
    const router = getRouter();

    await router.navigate({ to: "/movies/$id", params: { id: 550 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(
        queryClient.getQueryState(["movie", "details", 550, "ratings"])?.status,
      ).toBe("success");
    });
    await waitFor(() => {
      expect(
        queryClient.getQueryState(["movie", "details", 550, "external"])
          ?.status,
      ).toBe("success");
    });
  });

  it("should prefetch third-party movie data when a preloaded movie page is visited", async () => {
    const router = getRouter();

    await router.preloadRoute({ to: "/movies/$id", params: { id: 550 } });
    await router.navigate({ to: "/movies/$id", params: { id: 550 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(
        queryClient.getQueryState(["movie", "details", 550, "ratings"])?.status,
      ).toBe("success");
    });
    await waitFor(() => {
      expect(
        queryClient.getQueryState(["movie", "details", 550, "external"])
          ?.status,
      ).toBe("success");
    });
  });

  it("should not prefetch third-party tv data when a tv show page is preloaded", async () => {
    const router = getRouter();

    await router.preloadRoute({ to: "/tv-shows/$id", params: { id: 1399 } });

    const { queryClient } = router.options.context;

    expect(
      queryClient.getQueryState(["tv", "details", 1399, "ratings"]),
    ).toBeUndefined();
    expect(
      queryClient.getQueryState(["tv", "details", 1399, "external"]),
    ).toBeUndefined();
  });

  it("should prefetch third-party tv data when a tv show page is visited", async () => {
    const router = getRouter();

    await router.navigate({ to: "/tv-shows/$id", params: { id: 1399 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(
        queryClient.getQueryState(["tv", "details", 1399, "ratings"])?.status,
      ).toBe("success");
    });
    await waitFor(() => {
      expect(
        queryClient.getQueryState(["tv", "details", 1399, "external"])?.status,
      ).toBe("success");
    });
  });

  it("should not prefetch third-party person data when a person page is preloaded", async () => {
    const router = getRouter();

    await router.preloadRoute({ to: "/people/$id", params: { id: 287 } });

    const { queryClient } = router.options.context;

    expect(
      queryClient.getQueryState(["person", "details", 287, "external"]),
    ).toBeUndefined();
  });

  it("should prefetch third-party person data when a person page is visited", async () => {
    const router = getRouter();

    await router.navigate({ to: "/people/$id", params: { id: 287 } });

    const { queryClient } = router.options.context;

    await waitFor(() => {
      expect(
        queryClient.getQueryState(["person", "details", 287, "external"])
          ?.status,
      ).toBe("success");
    });
  });

  it("should not retry a lookup for an id TMDB cannot find", async () => {
    const requests: string[] = [];

    server.use(
      http.get("*/_serverFn/*", ({ request }) => {
        requests.push(request.url);

        return HttpResponse.json({ isNotFound: true }, { status: 404 });
      }),
    );

    const router = getRouter();

    await router.navigate({ params: { id: 999_999_999 }, to: "/movies/$id" });

    expect(requests).toHaveLength(1);
  });

  it("should retry a lookup once when the server fails", async () => {
    const requests: string[] = [];

    server.use(
      http.get("*/_serverFn/*", ({ request }) => {
        requests.push(request.url);

        return HttpResponse.text("Internal error", { status: 500 });
      }),
    );

    const router = getRouter();

    await router.navigate({ params: { id: 550 }, to: "/movies/$id" });

    expect(requests).toHaveLength(2);
  });
});
