import { createFileRoute } from "@tanstack/react-router";

import { answerChat } from "@/data/chat";
import { isHumanVisitor } from "@/lib/bot-id";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Every answer spends the OpenRouter budget, so only a visitor BotID vouches for gets one.
        if (__BOTID_ENABLED__ && !(await isHumanVisitor())) {
          return new Response("Forbidden", { status: 403 });
        }

        return await answerChat(request);
      },
    },
  },
});
