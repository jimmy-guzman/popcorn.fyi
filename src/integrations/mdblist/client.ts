import "@tanstack/react-start/server-only";
import { env } from "@/env";
import { createClient, createConfig } from "@/integrations/mdblist/gen/client";

const mdblistClient = createClient(
  createConfig({
    // The SDK lists bearer auth beside the api key and sends every scheme that gets a token, which would leak the key into an Authorization header.
    auth: (auth) => (auth.in === "query" ? env.MDBLIST_API_KEY : undefined),
    baseUrl: "https://api.mdblist.com",
  }),
);

export default mdblistClient;
