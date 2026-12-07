import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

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
    .getByRole("region", { name: "Trending movies" })
    .getByRole("listitem")
    .first()
    .getByRole("link")
    .click();

  return await reply;
};

const DARK_CLASS = /\bdark\b/u;
const FIGHT_CLUB_RESULT = /^Fight Club.*1999$/u;

test.describe("Home", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should show the trending movies", async ({ page }) => {
    const trending = page.getByRole("region", { name: "Trending movies" });

    await expect(trending.getByRole("listitem").first()).toBeVisible();
  });

  test("should navigate to Home", async ({ page }) => {
    await page.getByRole("link", { name: "popcorn.fyi" }).click();
    await expect(page).toHaveTitle("popcorn.fyi");
  });
});

test.describe("Sections", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should open the movie lists from the header", async ({ page }) => {
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Movies" })
      .click();
    await expect(page).toHaveTitle("Discover movies | popcorn.fyi");

    await page
      .getByRole("navigation", { name: "Movies lists" })
      .getByRole("link", { name: "Popular" })
      .click();
    await expect(page).toHaveTitle("Popular movies | popcorn.fyi");
  });

  test("should open the TV show lists from the header", async ({ page }) => {
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "TV shows" })
      .click();
    await expect(page).toHaveTitle("Discover TV shows | popcorn.fyi");

    await page
      .getByRole("navigation", { name: "TV shows lists" })
      .getByRole("link", { name: "Top rated" })
      .click();
    await expect(page).toHaveTitle("Top rated TV shows | popcorn.fyi");
  });

  test("should open the people lists from the header", async ({ page }) => {
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "People" })
      .click();
    await expect(page).toHaveTitle("Popular people | popcorn.fyi");

    await page
      .getByRole("navigation", { name: "People lists" })
      .getByRole("link", { name: "Trending" })
      .click();
    await expect(page).toHaveTitle("Trending people | popcorn.fyi");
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
    await page.goto("/search", { waitUntil: "commit" });
    await page
      .getByRole("searchbox", { name: "Search movies, TV shows, and people" })
      .pressSequentially("Marvel");
    releaseScripts(undefined);

    await expect(page).toHaveTitle('Search results for "Marvel" | popcorn.fyi');
  });

  test("should open search in another tab on a modified click", async ({
    page,
    context,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const tab = context.waitForEvent("page");
    await page
      .getByRole("link", { name: "Search", exact: true })
      .click({ modifiers: ["ControlOrMeta"] });
    await expect(await tab).toHaveURL((url) => url.pathname === "/search");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("should open a title from the search palette", async ({ page }) => {
    await page.goto("/");
    // The shortcut does nothing until the page hydrates.
    await page.waitForLoadState("networkidle");
    await page.keyboard.press("/");
    await page
      .getByPlaceholder("Search movies, TV shows, and people")
      .fill("Fight Club");
    await page.getByRole("option", { name: FIGHT_CLUB_RESULT }).click();

    await expect(page).toHaveURL("/movies/550");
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
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  });

  test("should keep the site nav for a bad link inside a section", async ({
    page,
  }) => {
    await page.goto("/movies/550/does-not-exist");

    await expect(
      page.getByRole("main").getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  });

  test("should keep the site nav for a title TMDB cannot find", async ({
    page,
  }) => {
    await page.goto("/movies/999999999");

    await expect(
      page.getByRole("main").getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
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

    const filter = page.getByRole("searchbox", {
      name: "Filter credits by title or role",
    });

    await filter.pressSequentially("Fight Club");
    releaseScripts(undefined);

    const credits = page.getByRole("main").locator("ol > li");

    await expect(credits.filter({ hasNotText: "Fight Club" })).toHaveCount(0);
    await expect(credits.first()).toBeVisible();
    await expect(filter).toHaveValue("Fight Club");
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

for (const [from, to] of [
  ["/movies/550/watch", "/movies/550"],
  ["/movies/550/similar", "/movies/550/recommendations"],
  ["/tv-shows/1399/watch", "/tv-shows/1399"],
  ["/tv-shows/1399/similar", "/tv-shows/1399/recommendations"],
] as const) {
  test(`should redirect ${from} to ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(to);
  });
}

test("should select credits for a person URL with leading zeros", async ({
  page,
}) => {
  await page.goto("/people/0287/credits");
  await expect(page.getByRole("tab", { name: "Credits" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});
