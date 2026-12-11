import { site } from "@/config/site";
import { render, screen } from "@/testing/utils";

import { SiteAskProvider } from "./site-ask-provider";
import { SiteNav } from "./site-nav";

describe(SiteNav, () => {
  it("should render the site logo", async () => {
    await render(
      <SiteAskProvider>
        <SiteNav />
      </SiteAskProvider>,
    );

    const logo = screen.getByRole("link", { name: site.title });

    expect(logo).toBeInTheDocument();
  });

  it("should link the logo to home", async () => {
    await render(
      <SiteAskProvider>
        <SiteNav />
      </SiteAskProvider>,
    );

    const homeLink = screen.getByRole("link", { name: site.title });

    expect(homeLink).toHaveAttribute("href", "/");
  });

  it("should link each section to its first list", async () => {
    await render(
      <SiteAskProvider>
        <SiteNav />
      </SiteAskProvider>,
    );

    expect(screen.getByRole("link", { name: "Movies" })).toHaveAttribute(
      "href",
      "/movies/discover",
    );
    expect(screen.getByRole("link", { name: "TV shows" })).toHaveAttribute(
      "href",
      "/tv-shows/discover",
    );
    expect(screen.getByRole("link", { name: "People" })).toHaveAttribute(
      "href",
      "/people/popular",
    );
  });

  it("should link search to the search page", async () => {
    await render(
      <SiteAskProvider>
        <SiteNav />
      </SiteAskProvider>,
    );

    const search = screen.getByRole("link", { name: "Search" });

    expect(search).toHaveAttribute("href", "/search");
  });
});
