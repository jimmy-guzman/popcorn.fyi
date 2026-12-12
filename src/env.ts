import "@tanstack/react-start/server-only";
import { createEnv } from "@t3-oss/env-core";
import * as v from "valibot";

export const env = createEnv({
  client: {},
  clientPrefix: "VITE_",
  emptyStringAsUndefined: true,
  runtimeEnv: process.env,
  server: {
    MDBLIST_API_KEY: v.string(),
    OPENROUTER_API_KEY: v.string(),
    TMDB_API_TOKEN: v.string(),
  },
  skipValidation: import.meta.env.MODE === "test",
});
