import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

const MENU_OPEN_TIMEOUT_MS = 1000;
const SEARCH_DEBOUNCE_MS = 500;

// The headers a browser's same-origin server function call sends, which the CSRF middleware requires.
const serverFnHeaders = {
  "sec-fetch-site": "same-origin",
  "x-tsr-serverfn": "true",
};

/**
 * Opens a trending title from Home with client-side navigation and returns the
 * first server function reply that carried input. Server function URLs differ
 * between dev and production builds, so tests take them from real traffic.
 */
const openTrendingTitle = async (page: Page) => {
  await page.goto("/");
  // A click before hydration loads the next page from the server and calls no server function.
  await page.waitForLoadState("networkidle");

  const reply = page.waitForResponse((response) => {
    const url = new URL(response.url());

    return (
      url.pathname.startsWith("/_serverFn/") && url.searchParams.has("payload")
    );
  });

  await page
    .getByRole("region", { name: "Also trending today" })
    .getByRole("link")
    .first()
    .click();

  return await reply;
};

const DARK_CLASS = /\bdark\b/u;

/**
 * Opens a nav menu, retrying while the page hydrates: a click that lands
 * before React attaches its handlers does nothing.
 */
const openNavMenu = async (page: Page, name: string) => {
  const trigger = page.getByRole("button", { name });

  await expect(async () => {
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true", {
      timeout: MENU_OPEN_TIMEOUT_MS,
    });
  }).toPass();
};

test.describe("Home", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should show more trending titles below the hero", async ({ page }) => {
    const alsoTrending = page.getByRole("region", {
      name: "Also trending today",
    });

    await expect(alsoTrending.getByRole("listitem")).toHaveCount(5);
  });

  test("should navigate to Home", async ({ page }) => {
    await page.getByRole("link", { name: "popcorn.fyi" }).click();
    await expect(page).toHaveTitle("popcorn.fyi");
  });
});

test.describe("Discover", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should navigate to Discover > Movies", async ({ page }) => {
    await openNavMenu(page, "Discover");
    await page.getByRole("link", { exact: true, name: "Movies" }).click();
    await expect(page).toHaveTitle("Discover movies | popcorn.fyi");
  });

  test("should navigate to Discover > TV Shows", async ({ page }) => {
    await openNavMenu(page, "Discover");
    await page.getByRole("link", { exact: true, name: "TV shows" }).click();

    await expect(page).toHaveTitle("Discover TV shows | popcorn.fyi");
  });
});

test.describe("Trending", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should navigate to Trending > Movies", async ({ page }) => {
    await openNavMenu(page, "Trending");
    await page.getByRole("link", { exact: true, name: "Movies" }).click();

    await expect(page).toHaveTitle("Trending movies | popcorn.fyi");
  });

  test("should navigate to Trending > TV Shows", async ({ page }) => {
    await openNavMenu(page, "Trending");
    await page.getByRole("link", { exact: true, name: "TV shows" }).click();
    await expect(page).toHaveTitle("Trending TV shows | popcorn.fyi");
  });

  test("should navigate to Trending > People", async ({ page }) => {
    await openNavMenu(page, "Trending");
    await page.getByRole("link", { exact: true, name: "People" }).click();
    await expect(page).toHaveTitle("Trending people | popcorn.fyi");
  });
});

test.describe("Popular", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should navigate to Movies > Popular", async ({ page }) => {
    await openNavMenu(page, "Movies");
    await page.getByRole("link", { exact: true, name: "Popular" }).click();

    await expect(page).toHaveTitle("Popular movies | popcorn.fyi");
  });

  test("should navigate to TV Shows > Popular", async ({ page }) => {
    await openNavMenu(page, "TV shows");
    await page.getByRole("link", { exact: true, name: "Popular" }).click();

    await expect(page).toHaveTitle("Popular TV shows | popcorn.fyi");
  });

  test("should navigate to People > Popular", async ({ page }) => {
    await openNavMenu(page, "People");
    await page.getByRole("link", { exact: true, name: "Popular" }).click();

    await expect(page).toHaveTitle("Popular people | popcorn.fyi");
  });
});

test.describe("Top Rated", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should navigate to Movies > Top Rated", async ({ page }) => {
    await openNavMenu(page, "Movies");
    await page.getByRole("link", { exact: true, name: "Top rated" }).click();

    await expect(page).toHaveTitle("Top rated movies | popcorn.fyi");
  });

  test("should navigate to TV Shows > Top Rated", async ({ page }) => {
    await openNavMenu(page, "TV shows");
    await page.getByRole("link", { exact: true, name: "Top rated" }).click();

    await expect(page).toHaveTitle("Top rated TV shows | popcorn.fyi");
  });
});

test.describe("Search", () => {
  test("should search with text typed before the page hydrates", async ({
    page,
  }) => {
    const { promise: typed, resolve: releaseScripts } =
      Promise.withResolvers<undefined>();

    await page.route("**/*.js", async (route) => {
      await typed;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "commit" });
    await page
      .getByRole("searchbox", { name: "Search movies and TV shows" })
      .pressSequentially("Marvel");
    releaseScripts(undefined);

    await expect(page).toHaveTitle('Search results for "Marvel" | popcorn.fyi');
  });

  test("should clear the search box after leaving a search opened directly", async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto("/search?q=Marvel");
    // A click before hydration loads Home from the server, which mounts a fresh search box.
    await page.waitForLoadState("networkidle");
    await page.getByRole("link", { name: "popcorn.fyi" }).click();
    await expect(page).toHaveTitle("popcorn.fyi");
    await page.clock.runFor(SEARCH_DEBOUNCE_MS);

    await expect(
      page.getByRole("searchbox", { name: "Search movies and TV shows" }),
    ).toHaveValue("");
    await expect(page).toHaveTitle("popcorn.fyi");
  });
});

test.describe("Theme", () => {
  test("should default to dark", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("html")).toHaveClass(DARK_CLASS);
  });

  test("should apply a stored light theme", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("theme", "light");
    });
    await page.goto("/");

    await expect(page.locator("html")).not.toHaveClass(DARK_CLASS);
  });
});

test.describe("Not found", () => {
  test("should show not found with the site nav", async ({ page }) => {
    await page.goto("/does-not-exist");

    await expect(
      page.getByRole("main").getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(page.getByRole("searchbox")).toBeVisible();
  });

  test("should keep the site nav for a bad link inside a section", async ({
    page,
  }) => {
    await page.goto("/movies/550/does-not-exist");

    await expect(
      page.getByRole("main").getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(page.getByRole("searchbox")).toBeVisible();
  });

  test("should keep the site nav for a title TMDB cannot find", async ({
    page,
  }) => {
    await page.goto("/movies/999999999");

    await expect(
      page.getByRole("main").getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(page.getByRole("searchbox")).toBeVisible();
  });
});

test.describe("Movie details", () => {
  test("should link to the movie's Wikipedia article", async ({ page }) => {
    await page.goto("/movies/550");

    await expect(page.getByRole("link", { name: "Wikipedia" })).toHaveAttribute(
      "href",
      "https://en.wikipedia.org/wiki/Fight_Club",
    );
  });

  test("should render the movie's external links on the server", async ({
    request,
  }) => {
    const response = await request.get("/movies/550");
    const html = await response.text();

    expect(html).toContain('href="https://en.wikipedia.org/wiki/Fight_Club"');
    expect(html).toContain('href="https://www.imdb.com/title/tt0137523"');
  });
});

test.describe("Person credits", () => {
  test("should filter credits with text typed before the page hydrates", async ({
    page,
  }) => {
    const { promise: typed, resolve: releaseScripts } =
      Promise.withResolvers<undefined>();

    await page.route("**/*.js", async (route) => {
      await typed;
      await route.continue();
    });
    await page.goto("/people/287/credits", { waitUntil: "commit" });

    const filter = page
      .getByRole("textbox", { name: "Filter credits" })
      .first();

    await filter.pressSequentially("Fight Club");
    releaseScripts(undefined);

    await expect(page.getByRole("button", { name: "Reset" })).toBeVisible();
    await expect(filter).toHaveValue("Fight Club");
    await expect(
      page
        .getByRole("table")
        .first()
        .locator("tbody")
        .getByRole("row")
        .filter({ hasNotText: "Fight Club" }),
    ).toHaveCount(0);
  });
});

test.describe("CDN caching", () => {
  test("should let the CDN cache a page", async ({ request }) => {
    const response = await request.get("/movies/550");

    expect(response.headers()["cache-control"]).toBe(
      "public, s-maxage=3600, stale-while-revalidate=86400",
    );
  });

  test("should let the CDN cache a server function reply", async ({ page }) => {
    const reply = await openTrendingTitle(page);

    expect(reply.status()).toBe(200);
    expect(reply.headers()["cache-control"]).toBe(
      "public, s-maxage=3600, stale-while-revalidate=86400",
    );
  });

  test("should keep the CDN from caching a failed server function call", async ({
    page,
    request,
  }) => {
    const reply = await openTrendingTitle(page);
    const { origin, pathname } = new URL(reply.url());

    // Without its payload the title id fails validation, so the call throws without reaching TMDB.
    const response = await request.get(`${origin}${pathname}`, {
      headers: serverFnHeaders,
    });

    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toBeUndefined();
  });

  test("should keep the CDN from caching a page that failed after a server function succeeded", async ({
    request,
  }) => {
    // The show's details load, then the season does not exist on TMDB.
    const response = await request.get("/tv-shows/1399/seasons/99");

    expect(response.status()).toBe(404);
    expect(response.headers()["cache-control"]).toBeUndefined();
  });

  test("should keep the CDN from caching a title TMDB cannot find", async ({
    request,
  }) => {
    const response = await request.get("/movies/999999999");

    expect(response.status()).toBe(404);
    expect(response.headers()["cache-control"]).toBeUndefined();
  });

  test("should keep the CDN from caching a missing page", async ({
    request,
  }) => {
    const response = await request.get("/does-not-exist");

    expect(response.status()).toBe(404);
    expect(response.headers()["cache-control"]).toBeUndefined();
  });
});
