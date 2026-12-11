import { SparklesIcon } from "lucide-react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";

import { useSiteAsk } from "./site-ask-provider";
import { SiteAskSheet } from "./site-ask-sheet";

const SiteAskToggle = () => {
  const { fieldRef, isOpen, panelId, setIsOpen, triggerRef } = useSiteAsk();

  const show = () => {
    // The closed panel is inert, so it has to open before its field can take focus.
    flushSync(() => {
      setIsOpen(true);
    });

    // A touch screen would raise its keyboard over the page the visitor wants to keep in view.
    if (!globalThis.matchMedia("(pointer: coarse)").matches) {
      // The panel is still sliding in, and scrolling to the field would drag the page sideways.
      fieldRef.current?.focus({ preventScroll: true });
    }
  };

  return (
    <Button
      aria-controls={panelId}
      aria-expanded={isOpen}
      aria-label="Ask"
      className="touch-target"
      onClick={
        isOpen
          ? () => {
              setIsOpen(false);
            }
          : show
      }
      ref={triggerRef}
      size="icon"
      variant="ghost"
    >
      <SparklesIcon aria-hidden />
    </Button>
  );
};

/** The header's Ask control: it toggles the docked panel on a wide screen and opens the conversation over the page on a narrow one. */
export const SiteAsk = () => {
  const { isWide } = useSiteAsk();

  return isWide ? <SiteAskToggle /> : <SiteAskSheet />;
};
