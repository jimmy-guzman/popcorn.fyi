import { isNavSectionActive } from "./is-nav-section-active";

describe(isNavSectionActive, () => {
  it("should match a mixed-case pathname, since the router matches routes case-insensitively", () => {
    expect(
      isNavSectionActive("/Movies/Popular", "/movies/popular"),
    ).toBeTruthy();
    expect(isNavSectionActive("/Movies/Popular", "/movies")).toBeTruthy();
  });

  it("should not match a sibling that only shares a prefix", () => {
    expect(isNavSectionActive("/movies-extra", "/movies")).toBeFalsy();
  });
});
