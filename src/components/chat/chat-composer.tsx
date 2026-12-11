import { ArrowUpIcon, SquareIcon } from "lucide-react";
import type { MouseEvent, ReactNode, RefObject } from "react";
import { useRef } from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";

interface ChatComposerProps {
  /** What the question is about, shown above the field. */
  children?: ReactNode;
  /** The question field, for a container that decides when to focus it. */
  fieldRef?: RefObject<HTMLTextAreaElement | null>;
  /** Whether a reply is on its way. The visitor can stop it, and cannot send until it ends. */
  isReplying: boolean;
  onSend: (question: string) => void;
  onStop: () => void;
  onTextChange: (text: string) => void;
  /** What the visitor has typed and not sent. */
  text: string;
}

export const ChatComposer = ({
  children,
  fieldRef,
  isReplying,
  onSend,
  onStop,
  onTextChange,
  text,
}: ChatComposerProps) => {
  const ownRef = useRef<HTMLTextAreaElement>(null);
  const field = fieldRef ?? ownRef;
  const question = text.trim();
  const canSend = question !== "" && !isReplying;

  // The input group's own handler looks for an input, so a click on the padding around a textarea would focus nothing.
  const focusField = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target instanceof Element && event.target.closest("button"))) {
      field.current?.focus();
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();

        if (canSend) {
          onSend(question);
          onTextChange("");
          // Stop takes the place of Send, so focus left on the button would let a held Enter stop the reply it just asked for.
          field.current?.focus();
        }
      }}
    >
      <InputGroup>
        <InputGroupTextarea
          aria-label="Ask about movies and TV shows"
          // The field grows with its text, and past this height it scrolls instead of pushing the conversation away.
          className="max-h-40"
          onChange={(event) => {
            onTextChange(event.target.value);
          }}
          onKeyDown={(event) => {
            // Enter also confirms a word in an input method editor, and that Enter must not send.
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="Ask about movies and TV shows"
          ref={field}
          rows={1}
          value={text}
        />
        {/* An addon follows the field in the markup, which the input group's focus order expects, and its alignment puts this one above the field. */}
        {children === undefined ? null : (
          <InputGroupAddon align="block-start" onClick={focusField}>
            {children}
          </InputGroupAddon>
        )}
        <InputGroupAddon align="block-end" onClick={focusField}>
          {isReplying ? (
            <InputGroupButton
              aria-label="Stop"
              className="touch-target-square ml-auto"
              onClick={(event) => {
                // Stop takes the place of Send, so the second click of a double click on Send lands here. The browser counts that click as 2.
                if (event.detail < 2) {
                  onStop();
                }
              }}
              size="icon-sm"
              variant="default"
            >
              <SquareIcon aria-hidden />
            </InputGroupButton>
          ) : (
            <InputGroupButton
              aria-label="Send"
              className="touch-target-square ml-auto"
              disabled={!canSend}
              size="icon-sm"
              type="submit"
              variant="default"
            >
              <ArrowUpIcon aria-hidden />
            </InputGroupButton>
          )}
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
};
