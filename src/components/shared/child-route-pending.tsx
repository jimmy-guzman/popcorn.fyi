import { useChildMatches, useRouter } from "@tanstack/react-router";

/**
 * The pending component of the route under the current one. A parent that
 * is still loading holds back its children, and its pending component cannot
 * render an `<Outlet />`, so this is how the child's placeholder shows inside
 * the parent's.
 */
export const ChildRoutePending = () => {
  const router = useRouter();

  const routeId = useChildMatches({
    select: (matches) => matches[0]?.routeId,
  });

  if (routeId === undefined) {
    return null;
  }

  const Pending = router.routesById[routeId].options.pendingComponent;

  return Pending ? <Pending /> : null;
};
