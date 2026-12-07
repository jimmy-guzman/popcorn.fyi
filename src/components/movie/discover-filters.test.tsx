import { http, HttpResponse } from "msw";

import { DiscoverSchema } from "@/data/movie/discover.list";
import { server } from "@/testing/mocks/server";
import { render, screen, waitFor } from "@/testing/utils";

import { MovieDiscoverFilters } from "./discover-filters";

const mockGenres = [{ id: 1, name: "Action" }];
const mockLanguages = [{ english_name: "English", iso_639_1: "en" }];

const mockProviders = [
  { display_priority: 1, provider_id: 2, provider_name: "Netflix" },
];

const mockRegions = [{ english_name: "United States", iso_3166_1: "US" }];

const discoverRenderOptions = {
  path: "/_layout/movies/discover/_layout" as const,
  validateSearch: DiscoverSchema,
};

const filters = (
  <MovieDiscoverFilters
    genres={mockGenres}
    languages={mockLanguages}
    providers={mockProviders}
    regions={mockRegions}
  />
);

describe(MovieDiscoverFilters, () => {
  it.each(["Genre", "Service", "Region", "Language", "Company", "Sort"])(
    "should show the %s filter without opening a panel",
    async (name) => {
      await render(filters, discoverRenderOptions);

      await expect(
        screen.findByRole("combobox", { name }),
      ).resolves.toBeInTheDocument();
    },
  );

  it("should show both ends of the date range", async () => {
    await render(filters, discoverRenderOptions);

    await expect(
      screen.findByRole("button", { name: "Released from" }),
    ).resolves.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Released until" }),
    ).toBeInTheDocument();
  });

  it("should show the chosen genre on its filter", async () => {
    const { user } = await render(filters, discoverRenderOptions);

    const genre = await screen.findByRole("combobox", { name: "Genre" });

    await user.click(genre);
    await user.click(await screen.findByRole("option", { name: "Action" }));

    await waitFor(() => {
      expect(genre).toHaveTextContent("Action");
    });
  });

  it("should show the chosen language on its filter", async () => {
    const { user } = await render(filters, discoverRenderOptions);

    const language = await screen.findByRole("combobox", { name: "Language" });

    await user.click(language);
    await user.click(await screen.findByRole("option", { name: "English" }));

    await waitFor(() => {
      expect(language).toHaveTextContent("English");
    });
  });

  it("should show the chosen sort order", async () => {
    const { user } = await render(filters, discoverRenderOptions);

    const sort = await screen.findByRole("combobox", { name: "Sort" });

    await user.click(sort);
    await user.click(
      await screen.findByRole("option", { name: "Popularity (low to high)" }),
    );

    await waitFor(() => {
      expect(sort).toHaveTextContent("Popularity (low to high)");
    });
  });

  it("should show the choices a link arrives with", async () => {
    await render(filters, {
      ...discoverRenderOptions,
      initialEntries: [
        '/_layout/movies/discover/_layout?sort_by=popularity.asc&with_genres="1"&watch_region=US',
      ],
    });

    await expect(
      screen.findByRole("combobox", { name: "Genre" }),
    ).resolves.toHaveTextContent("Action");
    expect(screen.getByRole("combobox", { name: "Sort" })).toHaveTextContent(
      "Popularity (low to high)",
    );
    expect(screen.getByRole("combobox", { name: "Region" })).toHaveTextContent(
      "United States",
    );
  });

  it("should clear one filter from its own menu", async () => {
    const { user } = await render(filters, {
      ...discoverRenderOptions,
      initialEntries: [
        '/_layout/movies/discover/_layout?with_genres="1"&watch_region=US',
      ],
    });

    const genre = await screen.findByRole("combobox", { name: "Genre" });

    await user.click(genre);
    await user.click(
      await screen.findByRole("button", { name: "Clear genre" }),
    );

    await waitFor(() => {
      expect(genre).not.toHaveTextContent("Action");
    });
  });

  it("should clear every filter at once", async () => {
    const { user } = await render(filters, {
      ...discoverRenderOptions,
      initialEntries: [
        '/_layout/movies/discover/_layout?with_genres="1"&with_original_language=en&watch_region=US',
      ],
    });

    await user.click(await screen.findByRole("button", { name: "Clear all" }));

    await waitFor(() => {
      expect(
        screen.getByRole("combobox", { name: "Genre" }),
      ).not.toHaveTextContent("Action");
    });
    expect(
      screen.getByRole("combobox", { name: "Language" }),
    ).not.toHaveTextContent("English");
  });

  it("should offer nothing to clear when no filter is set", async () => {
    await render(filters, discoverRenderOptions);

    await expect(
      screen.findByRole("combobox", { name: "Genre" }),
    ).resolves.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Clear all" }),
    ).not.toBeInTheDocument();
  });

  it("should offer every filter in a panel on a phone", async () => {
    const { user } = await render(filters, discoverRenderOptions);

    await user.click(await screen.findByRole("button", { name: "Filters" }));

    const panel = await screen.findByRole("dialog", { name: "Filters" });

    expect(panel).toHaveTextContent("Genre");
    expect(panel).toHaveTextContent("Service");
    expect(panel).toHaveTextContent("Language");
    expect(panel).toHaveTextContent("Company");
  });

  it("should close the panel when the visitor is done", async () => {
    const { user } = await render(filters, discoverRenderOptions);

    await user.click(await screen.findByRole("button", { name: "Filters" }));
    await user.click(await screen.findByRole("button", { name: "Done" }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("should name the company a link arrives with", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ result: { name: "Marvel Studios" } }),
      ),
    );

    await render(filters, {
      ...discoverRenderOptions,
      initialEntries: [
        '/_layout/movies/discover/_layout?with_companies="420"&watch_region=US',
      ],
    });

    await waitFor(() => {
      expect(
        screen.getByRole("combobox", { name: "Company" }),
      ).toHaveTextContent("Marvel Studios");
    });
  });

  it("should clear the company from its own menu", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ result: { name: "Marvel Studios" } }),
      ),
    );

    const { user } = await render(filters, {
      ...discoverRenderOptions,
      initialEntries: [
        '/_layout/movies/discover/_layout?with_companies="420"&watch_region=US',
      ],
    });

    const company = await screen.findByRole("combobox", { name: "Company" });

    await waitFor(() => {
      expect(company).toHaveTextContent("Marvel Studios");
    });

    await user.click(company);
    await user.click(
      await screen.findByRole("button", { name: "Clear company" }),
    );

    await waitFor(() => {
      expect(company).not.toHaveTextContent("Marvel Studios");
    });
  });
});
