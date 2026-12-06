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
// oxlint-disable-next-line promise/prefer-await-to-callbacks -- registers an interceptor the client calls, not a node-style completion callback
tmdbClient.interceptors.error.use((error, response) =>
  response?.status === 404 ? notFound() : error,
);

export default tmdbClient;
