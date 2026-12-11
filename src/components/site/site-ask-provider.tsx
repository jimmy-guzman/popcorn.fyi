import type { ReactNode, RefObject } from "react";
import {
  createContext,
  use,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { SidebarProvider } from "@/components/ui/sidebar";

import { ChatProvider } from "../chat/chat-provider";
import { useChatPage } from "../chat/use-chat-page";

// From Tailwind's xl breakpoint up, the page keeps 832px or more beside the docked panel.
const wide = "(min-width: 80rem)";

const watchWidth = (onChange: () => void) => {
  const screen = globalThis.matchMedia(wide);

  screen.addEventListener("change", onChange);

  return () => {
    screen.removeEventListener("change", onChange);
  };
};

const SiteAskContext = createContext<
  | {
      fieldRef: RefObject<HTMLTextAreaElement | null>;
      isNotFound: boolean;
      isOpen: boolean;
      isWide: boolean;
      panelId: string;
      setIsOpen: (isOpen: boolean) => void;
      triggerRef: RefObject<HTMLButtonElement | null>;
    }
  | undefined
>(undefined);

/** Reads what the header's Ask control and the docked panel share. Throws outside a `SiteAskProvider`. */
export const useSiteAsk = () => {
  const ask = use(SiteAskContext);

  if (ask === undefined) {
    throw new Error("useSiteAsk needs a SiteAskProvider above it");
  }

  return ask;
};

/** The page a question from Ask is about, when it is one the assistant can be told about. */
export const useAskPage = () => {
  const { isNotFound } = useSiteAsk();
  const page = useChatPage();

  // The router still matches the route of a page that was not found, and its id would fail every question.
  return isNotFound ? undefined : page;
};

interface SiteAskProviderProps {
  children: ReactNode;
  /** Whether the address leads to no page. */
  isNotFound?: boolean;
}

/** Holds the conversation and the docked panel's state for the page column and the panel beside it. */
export const SiteAskProvider = ({
  children,
  isNotFound = false,
}: SiteAskProviderProps) => {
  // The server cannot know the width. The conversation starts closed, so the narrow guess shows nothing wrong before the page hydrates.
  const isWide = useSyncExternalStore(
    watchWidth,
    () => globalThis.matchMedia(wide).matches,
    () => false,
  );

  const [isOpen, setIsOpen] = useState(false);

  // The control sits in the header and the panel beside the page, and each moves focus to the other.
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const ask = useMemo(
    () => ({
      fieldRef,
      isNotFound,
      isOpen,
      isWide,
      panelId,
      setIsOpen,
      triggerRef,
    }),
    [isNotFound, isOpen, isWide, panelId],
  );

  return (
    <ChatProvider>
      {/* No onOpenChange, so the Ctrl+B and Cmd+B shortcut the sidebar comes with cannot open or close the panel. It would drop the visitor's focus, and open a panel nobody asked for when a narrow window widens. */}
      <SidebarProvider open={isOpen} style={{ "--sidebar-width": "28rem" }}>
        <SiteAskContext value={ask}>{children}</SiteAskContext>
      </SidebarProvider>
    </ChatProvider>
  );
};
