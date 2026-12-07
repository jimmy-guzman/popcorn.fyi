import { createFileRoute, redirect } from "@tanstack/react-router";

// The similar list was dropped for the recommendations one. Old links land on its tab.
export const Route = createFileRoute("/_layout/tv-shows/$id/similar")({
  beforeLoad: ({ params }) => {
    redirect({
      params,
      replace: true,
      throw: true,
      to: "/tv-shows/$id/recommendations",
    });
  },
});
