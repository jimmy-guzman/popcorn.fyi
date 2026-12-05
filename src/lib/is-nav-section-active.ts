/**
 * True when `pathname` is exactly `sectionTo` or a nested path under it (segment boundary).
 * Case-insensitive, like the router's route matching; `sectionTo` is a lowercase route path.
 */
export const isNavSectionActive = (pathname: string, sectionTo: string) => {
  const path = pathname.toLowerCase();

  return (
    path === sectionTo ||
    (sectionTo !== "/" && path.startsWith(`${sectionTo}/`))
  );
};
