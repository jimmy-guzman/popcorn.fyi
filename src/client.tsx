import { StartClient } from "@tanstack/react-start/client";
import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";

import { ratingsFnUrl } from "@/data/ratings";
import { wikipediaFnUrl } from "@/data/wikipedia";
import { protectWithBotId } from "@/lib/protect-with-bot-id";

if (__BOTID_ENABLED__) {
  // BotID patches fetch before hydration, so the first protected call already carries its check. Only the MDBList and Wikidata calls and the chat are protected, so a browser that blocks BotID's script loses those and keeps navigation.
  protectWithBotId({
    protect: [
      { method: "GET", path: ratingsFnUrl },
      { method: "GET", path: wikipediaFnUrl },
      { method: "POST", path: "/api/chat" },
    ],
  });
}

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
  );
});
