import type { NavSection } from "@/config/nav";

import { isNavSectionActive } from "./is-nav-section-active";

describe(isNavSectionActive, () => {
  it("should match a mixed-case pathname, since the router matches routes case-insensitively", () => {
    const movies: NavSection = {
      lists: [{ title: "Popular", to: "/movies/popular" }],
      prefix: "/movies",
      title: "Movies",
    };

    expect(isNavSectionActive("/Movies/Popular", movies)).toBeTruthy();
    expect(isNavSectionActive("/Movies/27205", movies)).toBeTruthy();
  });

  it("should match a list that lives outside the section's prefix", () => {
    const movies: NavSection = {
      lists: [{ title: "Trending", to: "/trending/movies" }],
      prefix: "/movies",
      title: "Movies",
    };

    expect(isNavSectionActive("/trending/movies", movies)).toBeTruthy();
    expect(isNavSectionActive("/trending/movies/", movies)).toBeTruthy();
  });

  it("should not match a sibling that only shares a prefix", () => {
    const movies: NavSection = {
      lists: [{ title: "Popular", to: "/movies/popular" }],
      prefix: "/movies",
      title: "Movies",
    };

    expect(isNavSectionActive("/movies-extra", movies)).toBeFalsy();
  });
});
