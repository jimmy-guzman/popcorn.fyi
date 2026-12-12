import {
  fetchServerSentEvents,
  sessionStoragePersistence,
  useChat,
} from "@tanstack/ai-react";
import type { ReactNode } from "react";
import { createContext, use, useMemo, useState } from "react";

import { botIdFetch } from "@/lib/protect-with-bot-id";

const connection = fetchServerSentEvents("/api/chat", {
  fetchClient: botIdFetch,
});

// A conversation is stored under its id, so the id is the same on every load and a reload finds the conversation again. The id goes no further than this app's own endpoint.
const threadId = "ask";

// Tab storage ends with the tab, so a conversation from another day does not come back.
const persistence = sessionStoragePersistence();

const ChatContext = createContext<ReturnType<typeof useChat> | undefined>(
  undefined,
);

/** Whether the server refused the conversation for its length, which sending it again cannot fix. */
export const isTooLong = (error: Error) =>
  // The client reports the status only inside its message.
  error.message.startsWith("HTTP error! status: 413");

const DraftContext = createContext<
  { draft: string; setDraft: (draft: string) => void } | undefined
>(undefined);

/** Holds one conversation, and the question being typed for it, for everything below it. */
export const ChatProvider = ({
  children,
}: Readonly<{ children: ReactNode }>) => {
  const chat = useChat({ connection, persistence, threadId });
  // The field that shows the draft can be swapped for another one, as when a window resizes between the docked panel and the sheet.
  const [draft, setDraft] = useState("");
  const drafting = useMemo(() => ({ draft, setDraft }), [draft]);

  return (
    <ChatContext value={chat}>
      <DraftContext value={drafting}>{children}</DraftContext>
    </ChatContext>
  );
};

/** Reads the question being typed. Throws outside a `ChatProvider`. */
export const useDraft = () => {
  const drafting = use(DraftContext);

  if (drafting === undefined) {
    throw new Error("useDraft needs a ChatProvider above it");
  }

  return drafting;
};

/** Reads the conversation. Throws outside a `ChatProvider`. */
export const useConversation = () => {
  const chat = use(ChatContext);

  if (chat === undefined) {
    throw new Error("useConversation needs a ChatProvider above it");
  }

  return chat;
};
