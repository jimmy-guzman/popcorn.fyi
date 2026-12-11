import { useLocation } from "@tanstack/react-router";
import { cn } from "cn";
import {
  Maximize2Icon,
  Minimize2Icon,
  PanelRightCloseIcon,
  SparklesIcon,
} from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { ChatClear } from "../chat/chat-clear";
import { ChatThread } from "../chat/chat-thread";
import { useAskPage } from "./site-ask-provider";

/** The conversation over the page, for a screen too narrow to show both. It closes when the page changes. */
export const SiteAskSheet = () => {
  const { pathname } = useLocation();
  const page = useAskPage();

  // The sheet remembers the page it opened on, so following a link inside it closes it.
  const [openedOn, setOpenedOn] = useState<string>();
  const [isExpanded, setIsExpanded] = useState(false);
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  // Forgotten once the visitor leaves, or coming back to the page would open the sheet again.
  if (openedOn !== undefined && openedOn !== pathname) {
    setOpenedOn(undefined);
  }

  return (
    <Sheet
      onOpenChange={(nextOpen) => {
        setOpenedOn(nextOpen ? pathname : undefined);
      }}
      open={openedOn === pathname}
    >
      <SheetTrigger
        aria-label="Ask"
        render={<Button className="touch-target" size="icon" variant="ghost" />}
      >
        <SparklesIcon aria-hidden />
      </SheetTrigger>
      <SheetContent
        className={cn(
          "data-[side=right]:w-full",
          isExpanded
            ? "data-[side=right]:sm:max-w-3xl"
            : "data-[side=right]:sm:max-w-md",
        )}
        // A touch keeps the default, which leaves the field alone so the keyboard stays down.
        initialFocus={(openType) =>
          openType === "touch" ? true : fieldRef.current
        }
        showCloseButton={false}
      >
        <SheetHeader>
          <div className="flex items-center">
            {/* The header's Ask control and the field's placeholder already name the panel, so the title is for a screen reader. */}
            <SheetTitle className="sr-only">Ask</SheetTitle>
            <ChatClear />
            {/* Close keeps to the far side from New chat, since one stray tap there would throw the conversation away. */}
            <div className="ml-auto flex items-center gap-1 pointer-coarse:gap-4">
              <Button
                aria-label={isExpanded ? "Collapse" : "Expand"}
                // A phone already gives the sheet its full width.
                className="touch-target-square max-sm:hidden"
                onClick={() => {
                  setIsExpanded(!isExpanded);
                }}
                size="icon-sm"
                variant="ghost"
              >
                {isExpanded ? (
                  <Minimize2Icon aria-hidden />
                ) : (
                  <Maximize2Icon aria-hidden />
                )}
              </Button>
              {/* Closing keeps the conversation, so the control shows the panel sliding away instead of the X that dismisses a dialog. */}
              <SheetClose
                aria-label="Close"
                render={
                  <Button
                    className="touch-target-square"
                    size="icon-sm"
                    variant="ghost"
                  />
                }
              >
                <PanelRightCloseIcon aria-hidden />
              </SheetClose>
            </div>
          </div>
          <SheetDescription className="sr-only">
            Ask about movies, TV shows, and the people in them
          </SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 px-4 pb-4">
          <ChatThread fieldRef={fieldRef} page={page} />
        </div>
      </SheetContent>
    </Sheet>
  );
};
