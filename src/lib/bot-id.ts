import { createServerOnlyFn } from "@tanstack/react-start";
import { checkBotId } from "botid/server";

/**
 * Whether Vercel BotID vouches for the visitor behind the current request.
 * Only requests from a page that ran BotID's browser check can pass. A build
 * made outside Vercel has no BotID to ask, so there every visitor passes.
 */
export const isHumanVisitor = createServerOnlyFn(async () => {
  if (!__BOTID_ENABLED__) {
    return true;
  }

  const { isHuman } = await checkBotId();

  return isHuman;
});
