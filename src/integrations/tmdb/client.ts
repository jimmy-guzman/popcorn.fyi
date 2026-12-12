import "@tanstack/react-start/server-only";
import * as v from "valibot";

import { env } from "@/env";
import { createClient, createConfig } from "@/integrations/tmdb/gen/client";

import { TmdbError } from "./error";

const tmdbClient = createClient(
  createConfig({
    baseUrl: "https://api.themoviedb.org",
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${env.TMDB_API_TOKEN}`,
    },
  }),
);

const TmdbErrorBodySchema = v.object({ status_message: v.string() });

// The generated client throws TMDB's parsed error body, which is not an Error, so a chat tool would report it as "Unknown error".
tmdbClient.interceptors.error.use((failure, response) => {
  const body = v.safeParse(TmdbErrorBodySchema, failure);

  return new TmdbError(
    response?.status,
    body.success ? body.output.status_message : undefined,
    { cause: failure },
  );
});

export default tmdbClient;
