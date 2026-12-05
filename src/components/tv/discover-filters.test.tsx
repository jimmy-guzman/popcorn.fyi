import { http, HttpResponse } from "msw";

import { DiscoverSchema } from "@/data/tv/discover.list";
import { server } from "@/testing/mocks/server";
import { render, screen, waitFor } from "@/testing/utils";

import { TvDiscoverFilters } from "./discover-filters";

const mockGenres = [{ id: 1, name: "Drama" }];
const mockLanguages = [{ english_name: "English", iso_639_1: "en" }];
const mockProviders = [{ provider_id: 2, provider_name: "Netflix" }];
const mockRegions = [{ english_name: "United States", iso_3166_1: "US" }];

const discoverRenderOptions = {
  path: "/_layout/tv-shows/discover/_layout" as const,
  validateSearch: DiscoverSchema,
};

const filters = (
  <TvDiscoverFilters
    genres={mockGenres}
    languages={mockLanguages}
    providers={mockProviders}
    regions={mockRegions}
  />
);

/** Filters live behind a trigger, so every case opens the panel first. */
const openFilters = async (user: { click: (el: Element) => Promise<void> }) => {
  await user.click(screen.getByRole("button", { name: /filters/iu }));
};

describe(TvDiscoverFilters, () => {
  it.each([
    { label: "genre", name: /genre/iu },
    { label: "language", name: /language/iu },
    { label: "provider", name: /provider/iu },
    { label: "region", name: /region/iu },
    { label: "company", name: /company/iu },
    { label: "sort by", name: /sort by/iu },
  ])("should render the $label filter", async ({ name }) => {
    const { user } = await render(filters, discoverRenderOptions);

    await openFilters(user);

    await expect(
      screen.findByRole("combobox", { name }),
    ).resolves.toBeInTheDocument();
  });

  it("should render the date range filters", async () => {
    const { user } = await render(filters, discoverRenderOptions);

    await openFilters(user);

    await expect(screen.findByLabelText("From")).resolves.toBeInTheDocument();
    expect(screen.getByLabelText("To")).toBeInTheDocument();
  });

  it("should allow selecting a genre", async () => {
    const { user } = await render(filters, discoverRenderOptions);

    await openFilters(user);

    const genreSelect = await screen.findByRole("combobox", {
      name: /genre/iu,
    });

    await user.click(genreSelect);
    await user.click(await screen.findByRole("option", { name: "Drama" }));

    await waitFor(() => {
      expect(genreSelect).toHaveValue("Drama");
    });
  });

  it("should clear a filter from its active chip", async () => {
    const { user } = await render(filters, {
      ...discoverRenderOptions,
      initialEntries: [
        '/_layout/tv-shows/discover/_layout?with_genres="1"&watch_region=US',
      ],
    });

    await user.click(
      await screen.findByRole("button", { name: /clear genre/iu }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: /clear genre/iu }),
      ).not.toBeInTheDocument();
    });
  });

  it("should hydrate and keep selected values visible from URL search", async () => {
    const { user } = await render(filters, {
      ...discoverRenderOptions,
      initialEntries: [
        '/_layout/tv-shows/discover/_layout?sort_by=popularity.asc&with_genres="1"&watch_region=US',
      ],
    });

    await openFilters(user);

    await waitFor(async () => {
      await expect(
        screen.findByRole("combobox", { name: /genre/iu }),
      ).resolves.toHaveValue("Drama");
      expect(screen.getByRole("combobox", { name: /sort by/iu })).toHaveValue(
        "Popularity (low to high)",
      );
      expect(screen.getByRole("combobox", { name: /region/iu })).toHaveValue(
        "United States",
      );
    });
  });

  it("should name the company chip from a deep link", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ result: { name: "Marvel Studios" } }),
      ),
    );

    await render(filters, {
      ...discoverRenderOptions,
      initialEntries: [
        '/_layout/tv-shows/discover/_layout?with_companies="420"&watch_region=US',
      ],
    });

    await expect(
      screen.findByText("Marvel Studios"),
    ).resolves.toBeInTheDocument();
  });

  it("should clear the company filter from its active chip", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ result: { name: "Marvel Studios" } }),
      ),
    );

    const { user } = await render(filters, {
      ...discoverRenderOptions,
      initialEntries: [
        '/_layout/tv-shows/discover/_layout?with_companies="420"&watch_region=US',
      ],
    });

    await user.click(
      await screen.findByRole("button", { name: /clear company/iu }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: /clear company/iu }),
      ).not.toBeInTheDocument();
    });
  });
});
