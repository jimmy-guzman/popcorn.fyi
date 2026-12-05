/** True when `pathname` is exactly `sectionTo` or a nested path under it (segment boundary). */
export const isNavSectionActive = (pathname: string, sectionTo: string) =>
  pathname === sectionTo ||
  (sectionTo !== "/" && pathname.startsWith(`${sectionTo}/`));
