import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";

// Every page and server function returns the same public data to every visitor, so the CDN can answer repeat requests without invoking a function.
export const CDN_CACHE_CONTROL =
  "public, s-maxage=3600, stale-while-revalidate=86400";

// A server function that throws still replies 200 with the error in its body, so the header is set only once the call has returned.
const cdnCacheMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    // oxlint-disable-next-line node/callback-return -- next is a middleware continuation, and the header must follow a successful call
    const result = await next();

    setResponseHeader("Cache-Control", CDN_CACHE_CONTROL);

    return result;
  },
);

export const startInstance = createStart(() => ({
  functionMiddleware: [cdnCacheMiddleware],
  // Start installs this CSRF check by default only when src/start.ts does not exist.
  requestMiddleware: [
    createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === "serverFn" }),
  ],
}));
