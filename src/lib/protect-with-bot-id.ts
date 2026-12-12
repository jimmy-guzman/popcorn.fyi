// TODO: move out of `src/lib/`, which ARCHITECTURE.md reserves for platform-independent helpers: it patches the browser's fetch.
import type { CustomFetch } from "@tanstack/react-start";
import { initBotId } from "botid/client/core";

const BOTID_SCRIPT_DIRECTORY = "/149e9513-01fa-4fb0-aad4-566afd725d1b/";

// Requests sent through `botIdFetch` that BotID has not sent yet, keyed by the signal each carries.
const waitingForBotId = new Map<AbortSignal, AbortController>();

// Aborts a waiting request so `botIdFetch` sends it again under BotID's new check.
const BOTID_RESTARTED = new Error("BotID started its check over");

const isBotIdScript = (
  target: EventTarget | null,
): target is HTMLScriptElement =>
  target instanceof HTMLScriptElement &&
  new URL(target.src).pathname.startsWith(BOTID_SCRIPT_DIRECTORY);

const rejectOnAbort = async (signal: AbortSignal) =>
  // oxlint-disable-next-line promise/avoid-new -- turns the abort event into a rejection; Promise.withResolvers is missing from browsers Vite's default build target still supports.
  await new Promise<never>((_resolve, reject) => {
    signal.addEventListener(
      "abort",
      () => {
        reject(
          signal.reason instanceof Error
            ? signal.reason
            : new Error("The request was aborted", { cause: signal.reason }),
        );
      },
      { once: true },
    );
  });

const abortWith = (
  controller: AbortController,
  signal?: AbortSignal | null,
) => {
  if (signal?.aborted === true) {
    controller.abort(signal.reason);
  }

  signal?.addEventListener(
    "abort",
    () => {
      controller.abort(signal.reason);
    },
    { once: true },
  );
};

// BotID starts its check over when the tab becomes visible again or the browser comes back online, and a request already waiting stays on the old check forever.
const restartWaitingRequests = () => {
  if (!document.hidden) {
    for (const controller of waitingForBotId.values()) {
      controller.abort(BOTID_RESTARTED);
    }
  }
};

const sendThroughBotId: CustomFetch = async (input, init) => {
  const controller = new AbortController();
  const aborted = rejectOnAbort(controller.signal);

  abortWith(controller, init?.signal);
  waitingForBotId.set(controller.signal, controller);

  try {
    return await Promise.race([
      window.fetch(input, { ...init, signal: controller.signal }),
      aborted,
    ]);
  } finally {
    waitingForBotId.delete(controller.signal);
  }
};

/**
 * Fetches with BotID's check, for a request `protectWithBotId` lists. When
 * BotID's script fails to load, a request still waiting on the check fails and
 * is never sent. When BotID starts its check over, a waiting request waits on
 * the new check. A request BotID already sent is left alone.
 */
export const botIdFetch: CustomFetch = async (input, init) => {
  try {
    return await sendThroughBotId(input, init);
  } catch (error) {
    if (error === BOTID_RESTARTED) {
      return await botIdFetch(input, init);
    }

    throw error;
  }
};

/** Runs BotID's browser check on the requests `protect` lists. */
export const protectWithBotId = (options: Parameters<typeof initBotId>[0]) => {
  // botid 1.5.15 takes a script tag already in the page as loaded, and only a successful load settles the check it awaits. Removing the failed tag makes the next request load the script again, the same recovery BotID runs when the tab becomes visible again or the browser comes back online. The listener captures because a script's error event does not bubble.
  document.addEventListener(
    "error",
    (event) => {
      if (isBotIdScript(event.target)) {
        event.target.remove();

        for (const controller of waitingForBotId.values()) {
          controller.abort(
            new Error("BotID did not send the request", { cause: event }),
          );
        }
      }
    },
    { capture: true },
  );

  // BotID sends a checked request through the fetch it finds when it starts, so this layer sees the moment a request stops waiting on the check.
  const sendFetch = window.fetch;

  window.fetch = async (input, init) => {
    if (init?.signal) {
      waitingForBotId.delete(init.signal);
    }

    return await sendFetch(input, init);
  };

  initBotId(options);

  // After `initBotId`: BotID's own listener has to start the new check before a restarted request reads it, and a browser runs microtasks between listeners.
  window.addEventListener("online", restartWaitingRequests);
  window.addEventListener("visibilitychange", restartWaitingRequests);
};
