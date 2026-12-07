import { createFileRoute, redirect } from "@tanstack/react-router";

// The similar list was dropped for the recommendations one. Old links land on its tab.
export const Route = createFileRoute("/_layout/movies/$id/similar")({
  beforeLoad: ({ params }) => {
    redirect({
      params,
      replace: true,
      throw: true,
      to: "/movies/$id/recommendations",
    });
  },
});
