import type { ReactNode, RefObject } from "react";
import {
  createContext,
  use,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";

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
      /** Closes the docked panel, and returns focus to the Ask control when the panel held it. */
      hide: () => void;
      isNotFound: boolean;
      isOpen: boolean;
      isWide: boolean;
      panelId: string;
      panelRef: RefObject<HTMLElement | null>;
      /** Opens the docked panel and puts the visitor in its field. */
      show: () => void;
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
  const panelRef = useRef<HTMLElement>(null);
  const panelId = useId();

  const show = useCallback(() => {
    // The closed panel is inert, so it has to open before its field can take focus.
    flushSync(() => {
      setIsOpen(true);
    });

    // A touch screen would raise its keyboard over the page the visitor wants to keep in view.
    if (!globalThis.matchMedia("(pointer: coarse)").matches) {
      // The panel is still sliding in, and scrolling to the field would drag the page sideways.
      fieldRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const hide = useCallback(() => {
    // The panel goes inert as it closes, and focus left inside it would be lost.
    if (panelRef.current?.contains(document.activeElement) === true) {
      triggerRef.current?.focus();
    }

    setIsOpen(false);
  }, []);

  // The sidebar's Ctrl+B and Cmd+B shortcut ends up here. A narrow screen has no docked panel, and a change made there would show as an open panel once the window widens.
  const toggleDocked = (nextOpen: boolean) => {
    if (!isWide) {
      return;
    }

    if (nextOpen) {
      show();
    } else {
      hide();
    }
  };

  const ask = useMemo(
    () => ({
      fieldRef,
      hide,
      isNotFound,
      isOpen,
      isWide,
      panelId,
      panelRef,
      show,
      triggerRef,
    }),
    [hide, isNotFound, isOpen, isWide, panelId, show],
  );

  return (
    <ChatProvider>
      <SidebarProvider
        onOpenChange={toggleDocked}
        open={isOpen}
        style={{ "--sidebar-width": "28rem" }}
      >
        <SiteAskContext value={ask}>{children}</SiteAskContext>
      </SidebarProvider>
    </ChatProvider>
  );
};
