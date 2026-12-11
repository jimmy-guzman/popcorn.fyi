import { SparklesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useSiteAsk } from "./site-ask-provider";
import { SiteAskSheet } from "./site-ask-sheet";

const SiteAskToggle = () => {
  const { hide, isOpen, panelId, show, triggerRef } = useSiteAsk();

  return (
    <Button
      aria-controls={panelId}
      aria-expanded={isOpen}
      aria-label="Ask"
      className="touch-target"
      onClick={isOpen ? hide : show}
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
