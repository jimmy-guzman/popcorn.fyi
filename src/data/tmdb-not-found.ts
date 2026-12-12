import { notFound } from "@tanstack/react-router";
import { createMiddleware } from "@tanstack/react-start";

import { TmdbError } from "@/integrations/tmdb/error";

/** Turns TMDB's 404 into the router's `notFound()`, so a page for an unknown TMDB id answers 404 instead of 500. */
export const tmdbNotFoundMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) {
      // oxlint-disable-next-line typescript/only-throw-error -- the router recognizes notFound() by its shape, not as an Error
      throw notFound();
    }

    throw error;
  }
});
