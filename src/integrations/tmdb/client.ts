import "@tanstack/react-start/server-only";
import { notFound } from "@tanstack/react-router";

import { env } from "@/env";
import { createClient, createConfig } from "@/integrations/tmdb/gen/client";

const tmdbClient = createClient(
  createConfig({
    baseUrl: "https://api.themoviedb.org",
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${env.TMDB_API_TOKEN}`,
    },
  }),
);

// A route loader that throws notFound() answers 404, while TMDB's own error body would make the page a 500.
tmdbClient.interceptors.error.use((failure, response) =>
  response?.status === 404 ? notFound() : failure,
);

export default tmdbClient;
