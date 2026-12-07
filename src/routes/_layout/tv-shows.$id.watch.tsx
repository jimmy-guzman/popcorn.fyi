import { createFileRoute, redirect } from "@tanstack/react-router";

// Where to watch moved to the top of the title page. Old links still land on it.
export const Route = createFileRoute("/_layout/tv-shows/$id/watch")({
  beforeLoad: ({ params }) => {
    redirect({ params, replace: true, throw: true, to: "/tv-shows/$id" });
  },
});
