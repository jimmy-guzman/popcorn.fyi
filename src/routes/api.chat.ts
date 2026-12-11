import { createFileRoute } from "@tanstack/react-router";

import { answerChat } from "@/data/chat";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => await answerChat(request),
    },
  },
});
