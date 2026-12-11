import {
  fetchServerSentEvents,
  sessionStoragePersistence,
  useChat,
} from "@tanstack/ai-react";
import type { ReactNode } from "react";
import { createContext, use } from "react";

const connection = fetchServerSentEvents("/api/chat");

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

/** Holds one conversation for everything below it. */
export const ChatProvider = ({
  children,
}: Readonly<{ children: ReactNode }>) => {
  const chat = useChat({ connection, persistence, threadId });

  return <ChatContext value={chat}>{children}</ChatContext>;
};

/** Reads the conversation. Throws outside a `ChatProvider`. */
export const useConversation = () => {
  const chat = use(ChatContext);

  if (chat === undefined) {
    throw new Error("useConversation needs a ChatProvider above it");
  }

  return chat;
};
