import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from "@tanstack/react-start";
import { getRequest, setResponseHeader } from "@tanstack/react-start/server";

import { isHumanVisitor } from "@/lib/bot-id";

// Every page and server function returns the same public data to every visitor, so the CDN can answer repeat requests without invoking a function.
export const CDN_CACHE_CONTROL =
  "public, s-maxage=3600, stale-while-revalidate=86400";

/** Whether a request calls a server function over HTTP, as opposed to loading a page whose render calls server functions in-process. */
export const isServerFnRequest = (request: Request) =>
  new URL(request.url).pathname.startsWith("/_serverFn/");

// A server function that throws still replies 200 with the error in its body, so the header is set only once the call has returned.
const cdnCacheMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    // oxlint-disable-next-line node/callback-return -- next is a middleware continuation, and the header must follow a successful call
    const result = await next();

    // During SSR the call shares the page's response, whose cache policy src/server.ts decides from the page's own status.
    if (isServerFnRequest(getRequest())) {
      setResponseHeader("Cache-Control", CDN_CACHE_CONTROL);
    }

    return result;
  },
);

// A bot that renders pages in a browser also calls server functions from it, and each call can spend a third-party rate limit. Throwing before the cache middleware keeps a refusal out of the CDN.
const botIdMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    if (isServerFnRequest(getRequest()) && !(await isHumanVisitor())) {
      throw new Error("BotID did not vouch for this visitor");
    }

    return await next();
  },
);

export const startInstance = createStart(() => ({
  functionMiddleware: [botIdMiddleware, cdnCacheMiddleware],
  // Start installs this CSRF check by default only when src/start.ts does not exist. A POST route gets it too, so another site cannot spend the chat budget from its visitors' browsers.
  requestMiddleware: [
    createCsrfMiddleware({
      filter: (ctx) =>
        ctx.handlerType === "serverFn" || ctx.request.method === "POST",
    }),
  ],
}));
