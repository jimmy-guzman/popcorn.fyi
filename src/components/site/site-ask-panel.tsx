import { PanelRightCloseIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
} from "@/components/ui/sidebar";

import { ChatClear } from "../chat/chat-clear";
import { ChatThread } from "../chat/chat-thread";
import { useAskPage, useSiteAsk } from "./site-ask-provider";

/** The conversation docked beside the page on a wide screen. The page stays in use and gives up the panel's width, and the panel stays open from page to page. */
export const SiteAskPanel = () => {
  const page = useAskPage();

  const { fieldRef, isOpen, isWide, panelId, setIsOpen, triggerRef } =
    useSiteAsk();

  if (!isWide) {
    return null;
  }

  return (
    <Sidebar side="right">
      <aside
        aria-label="Ask"
        className="flex min-h-0 flex-1 flex-col"
        id={panelId}
        // The closed panel only slides off screen, so its controls would still take focus.
        inert={!isOpen}
      >
        <SidebarHeader className="flex-row items-center">
          <ChatClear />
          {/* Close keeps to the far side from New chat, since one stray click there would throw the conversation away. */}
          <Button
            aria-label="Close"
            className="touch-target-square ml-auto"
            onClick={() => {
              setIsOpen(false);
              // The close button goes inert with the panel, and focus would be lost with it.
              triggerRef.current?.focus();
            }}
            size="icon-sm"
            variant="ghost"
          >
            <PanelRightCloseIcon aria-hidden />
          </Button>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="min-h-0 flex-1">
            <SidebarGroupContent className="min-h-0 flex-1">
              <ChatThread fieldRef={fieldRef} page={page} />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </aside>
    </Sidebar>
  );
};
