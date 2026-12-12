// TODO: move out of `src/lib/`, which ARCHITECTURE.md reserves for platform-independent helpers: it runs on the server and in the browser.
import { createMiddleware, createServerOnlyFn } from "@tanstack/react-start";
import { checkBotId } from "botid/server";

import { botIdFetch } from "./protect-with-bot-id";

/**
 * Whether Vercel BotID vouches for the visitor behind the current request. Ask
 * only when `__BOTID_ENABLED__`: a build made outside Vercel has no BotID.
 */
export const isHumanVisitor = createServerOnlyFn(async () => {
  const { isHuman } = await checkBotId();

  return isHuman;
});

/**
 * Sends a server function call through BotID's check in the browser, and
 * refuses it on the server when BotID does not vouch for the visitor. Only a
 * browser that ran the check passes, so a server render must not call a
 * function that uses this, and each such function also needs its `url` in the
 * protect list in `src/client.tsx`.
 */
export const humanOnlyMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => await next({ fetch: botIdFetch }))
  .server(async ({ next }) => {
    if (__BOTID_ENABLED__ && !(await isHumanVisitor())) {
      throw new Error("BotID did not vouch for this visitor");
    }

    return await next();
  });
