import { SquarePenIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useConversation } from "./chat-provider";

/** Starts a new conversation, which throws the current one away and a reply on its way with it. Renders nothing while there is no conversation. */
export const ChatClear = () => {
  const { clear, messages } = useConversation();

  return messages.length > 0 ? (
    <Button
      aria-label="New chat"
      className="touch-target-square"
      onClick={clear}
      size="icon-sm"
      variant="ghost"
    >
      <SquarePenIcon aria-hidden />
    </Button>
  ) : null;
};
