import { within } from "@testing-library/react";
import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";
import { render, screen } from "@/testing/utils";

import { SiteSearch } from "./site-search";

describe(SiteSearch, () => {
  it("should open from the search link without leaving the page", async () => {
    const { user } = await render(<SiteSearch />);

    await user.click(screen.getByRole("link", { name: "Search" }));

    await expect(
      screen.findByRole("combobox", { name: "Search titles and people" }),
    ).resolves.toBeVisible();
  });

  it("should open when the visitor presses slash", async () => {
    const { user } = await render(<SiteSearch />);

    await user.keyboard("/");

    await expect(screen.findByRole("dialog")).resolves.toBeInTheDocument();
  });

  it("should list matching titles with their type and year", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: {
            page: 1,
            results: [
              {
                id: 438_631,
                media_type: "movie",
                release_date: "2021-09-15",
                title: "Dune",
              },
              {
                first_air_date: "2024-11-17",
                id: 90_228,
                media_type: "tv",
                name: "Dune: Prophecy",
              },
            ],
          },
        }),
      ),
    );

    const { user } = await render(<SiteSearch />);

    await user.keyboard("/");
    await user.type(await screen.findByRole("combobox"), "dune");

    await expect(
      screen.findByRole("option", { name: "Dune Movie · 2021" }),
    ).resolves.toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Dune: Prophecy TV show · 2024" }),
    ).toBeInTheDocument();
  });

  it("should offer the full results for what was typed", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ result: { page: 1, results: [] } }),
      ),
    );

    const { user } = await render(<SiteSearch />);

    await user.keyboard("/");
    await user.type(await screen.findByRole("combobox"), "dune");

    await expect(
      screen.findByRole("option", {
        name: 'See all results for "dune"',
      }),
    ).resolves.toBeInTheDocument();
    expect(screen.getByText('No matches for "dune".')).toBeVisible();
  });

  it("should clear previous suggestions when a new title is entered", async () => {
    server.use(
      http.get("*/_serverFn/*", ({ request }) =>
        HttpResponse.json({
          result: {
            results: request.url.includes("alien")
              ? [{ id: 348, media_type: "movie", title: "Alien" }]
              : [{ id: 438_631, media_type: "movie", title: "Dune" }],
          },
        }),
      ),
    );
    const { user } = await render(<SiteSearch />);
    await user.keyboard("/");
    const input = await screen.findByRole("combobox");
    await user.type(input, "dune");
    await screen.findByRole("option", { name: "Dune Movie" });
    await user.clear(input);
    await user.type(input, "alien");
    expect(
      screen.queryByRole("option", { name: "Dune Movie" }),
    ).not.toBeInTheDocument();
    await expect(
      screen.findByRole("option", { name: "Alien Movie" }),
    ).resolves.toBeVisible();
  });

  it("should keep full search available after a lookup fails", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.text("Unavailable", { status: 503 }),
      ),
    );
    const { user } = await render(<SiteSearch />);
    await user.keyboard("/");
    await user.type(await screen.findByRole("combobox"), "alien");
    await expect(
      screen.findByText("Search is temporarily unavailable."),
    ).resolves.toBeVisible();
    expect(
      screen.getByRole("option", { name: 'See all results for "alien"' }),
    ).toBeVisible();
  });

  it("should name a result whose title TMDB sends blank", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: {
            page: 1,
            results: [
              {
                id: 1,
                media_type: "movie",
                original_title: "Le Samouraï",
                release_date: "1967-10-25",
                title: "",
              },
              {
                first_air_date: "2024-01-01",
                id: 2,
                media_type: "tv",
                name: " ",
              },
            ],
          },
        }),
      ),
    );

    const { user } = await render(<SiteSearch />);

    await user.keyboard("/");
    await user.type(await screen.findByRole("combobox"), "samourai");

    await expect(
      screen.findByRole("option", { name: "Le Samouraï Movie · 1967" }),
    ).resolves.toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Untitled TV show TV show · 2024" }),
    ).toBeInTheDocument();
  });

  it("should show each result's poster or portrait", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: {
            page: 1,
            results: [
              {
                id: 438_631,
                media_type: "movie",
                poster_path: "/dune.jpg",
                release_date: "2021-09-15",
                title: "Dune",
              },
              {
                id: 1_190_668,
                media_type: "person",
                name: "Timothée Chalamet",
                profile_path: "/chalamet.jpg",
              },
            ],
          },
        }),
      ),
    );

    const { user } = await render(<SiteSearch />);

    await user.keyboard("/");
    await user.type(await screen.findByRole("combobox"), "dune");

    const movie = await screen.findByRole("option", {
      name: "Dune Movie · 2021",
    });

    const person = screen.getByRole("option", {
      name: "Timothée Chalamet Person",
    });

    expect(within(movie).getByRole("presentation")).toHaveAttribute(
      "src",
      "https://image.tmdb.org/t/p/w185//dune.jpg",
    );
    expect(within(person).getByRole("presentation")).toHaveAttribute(
      "src",
      "https://image.tmdb.org/t/p/w185//chalamet.jpg",
    );
  });

  it("should show no picture for a result TMDB has no image for", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: {
            page: 1,
            results: [
              {
                id: 438_631,
                media_type: "movie",
                poster_path: null,
                release_date: "2021-09-15",
                title: "Dune",
              },
            ],
          },
        }),
      ),
    );

    const { user } = await render(<SiteSearch />);

    await user.keyboard("/");
    await user.type(await screen.findByRole("combobox"), "dune");

    const movie = await screen.findByRole("option", {
      name: "Dune Movie · 2021",
    });

    expect(within(movie).queryByRole("presentation")).not.toBeInTheDocument();
  });
});
