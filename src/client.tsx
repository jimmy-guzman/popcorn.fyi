import { StartClient } from "@tanstack/react-start/client";
import { initBotId } from "botid/client/core";
import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";

// BotID patches fetch before hydration, so the first server function call already carries its check.
if (__BOTID_ENABLED__) {
  initBotId({
    protect: [
      { method: "*", path: "/_serverFn/*" },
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
