import type { UIMessage } from "@tanstack/ai-react";
import type { RefObject } from "react";
import { Fragment } from "react";
import { takeWhile } from "remeda";
import * as v from "valibot";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Marker, MarkerContent } from "@/components/ui/marker";
import { Message, MessageContent } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { region } from "@/config/region";
import { urls } from "@/config/urls";
import type { ChatPage } from "@/schemas/chat";
import { ChatPageSchema } from "@/schemas/chat";

import { ChatComposer } from "./chat-composer";
import { isTooLong, useConversation, useDraft } from "./chat-provider";
import { ChatReply, pickLinkedTitles } from "./chat-reply";
import { ChatSteps } from "./chat-steps";
import { ChatSubject } from "./chat-subject";
import { ChatTitles, collectTitles } from "./chat-titles";
import { useChatSubject } from "./use-chat-subject";

const aboutTitle = [
  "Where can I watch this?",
  "Who is in it?",
  "More like this",
];

const suggestions = {
  anywhere: [
    "A thriller from the 90s under two hours",
    "The best comedies on Netflix",
    "Shows like Severance",
  ],
  collection: ["What order should I watch these in?", "Which is rated best?"],
  discover: ["Which of these are rated best?", "Which of these are newest?"],
  movie: aboutTitle,
  person: ["What are they best known for?", "What have they made lately?"],
  tv: aboutTitle,
};

const readText = (message: UIMessage) =>
  message.parts
    .map((part) => (part.type === "text" ? part.content : ""))
    .join("")
    .trim();

// The scroller picks where a saved conversation opens from the heights of its rows. A row the browser has yet to draw reports a placeholder height, which made every conversation look short enough to open at its end.
const alwaysDrawn = "[content-visibility:visible]";

// A stopped or failed reply can leave a tool call without its result, and the endpoint refuses a conversation that holds one.
const dropUnfinishedCalls = (messages: readonly UIMessage[]) =>
  messages.flatMap((message) => {
    const parts = message.parts.filter(
      (part) =>
        part.type !== "tool-call" ||
        part.output !== undefined ||
        message.parts.some(
          (other) =>
            other.type === "tool-result" && other.toolCallId === part.id,
        ),
    );

    return parts.length > 0 ? [{ ...message, parts }] : [];
  });

/** The page a question was asked from, or nothing when it was asked from one the assistant is not told about. */
const readAskedFrom = (question: UIMessage) => {
  const page = v.safeParse(ChatPageSchema, question.metadata?.page);

  return page.success ? page.output : undefined;
};

interface ChatThreadProps {
  /** The question field, for a container that decides when to focus it. */
  fieldRef?: RefObject<HTMLTextAreaElement | null>;
  /** The page the visitor asks from, which the server describes for the model. */
  page?: ChatPage;
}

/** The conversation and the field that continues it. Fills the height of its container. */
export const ChatThread = ({ fieldRef, page }: ChatThreadProps) => {
  const { clear, error, isLoading, messages, sendMessage, setMessages, stop } =
    useConversation();

  const { draft, setDraft } = useDraft();

  const turns = messages.flatMap((message, index) =>
    message.role === "user"
      ? [
          {
            question: message,
            replies: takeWhile(
              messages.slice(index + 1),
              (reply) => reply.role !== "user",
            ),
          },
        ]
      : [],
  );

  const found = collectTitles(messages);

  const subject = useChatSubject(page);

  const send = (
    question: string,
    from: ChatPage | undefined,
    history: readonly UIMessage[],
    id?: string,
  ) => {
    setMessages(dropUnfinishedCalls(history));
    // The question keeps its page, since the visitor can be on another one by the time they retry it.
    void sendMessage(
      { content: question, id, metadata: { page: from } },
      { body: { page: from } },
    );
  };

  const ask = (question: string) => {
    send(question, page, messages);
  };

  // The client's own reload sends the conversation without the page, so a retry drops the unanswered question and asks it again. The question keeps its id, and with it its place in the transcript: the scroller treats a new row in an old one's place as a reason to jump to an earlier question.
  const askAgain = () => {
    const unanswered = turns.at(-1)?.question;

    if (unanswered) {
      send(
        readText(unanswered),
        readAskedFrom(unanswered),
        messages.slice(0, messages.indexOf(unanswered)),
        unanswered.id,
      );
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="min-h-0 flex-1">
        {turns.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Find something to watch</EmptyTitle>
              <EmptyDescription>
                Ask by genre, cast, or streaming service. Answers come from
                TMDB. Where to watch: {region.name}.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          // A conversation that comes back after a reload opens on its last question, with the answer under it.
          <MessageScrollerProvider
            autoScroll
            defaultScrollPosition="last-anchor"
          >
            <MessageScroller>
              <MessageScrollerViewport aria-label="Conversation">
                {/* The content is a log, which a screen reader announces additions to. It waits while the log is busy, so it reads a reply once it is whole. */}
                <MessageScrollerContent aria-busy={isLoading}>
                  {turns.map(({ question, replies }, index) => {
                    const parts = replies.flatMap((reply) => reply.parts);

                    const titles = pickLinkedTitles(
                      replies.map(readText).join("\n"),
                      found,
                    ).filter(
                      // The visitor is already looking at the page's own title.
                      (title) =>
                        !(
                          page &&
                          "id" in page &&
                          page.id === title.id &&
                          page.kind === title.mediaType
                        ),
                    );

                    const isWaiting =
                      isLoading &&
                      index === turns.length - 1 &&
                      parts.at(-1)?.type !== "text";

                    // A stopped reply, or one a reload cut off, leaves no error behind.
                    const isUnanswered =
                      !isLoading &&
                      !error &&
                      index === turns.length - 1 &&
                      replies.every((reply) => readText(reply) === "");

                    return (
                      <Fragment key={question.id}>
                        <MessageScrollerItem
                          className={alwaysDrawn}
                          messageId={question.id}
                          scrollAnchor
                        >
                          <Message align="end">
                            <MessageContent>
                              <Bubble align="end" variant="muted">
                                <BubbleContent>
                                  {readText(question)}
                                </BubbleContent>
                              </Bubble>
                            </MessageContent>
                          </Message>
                        </MessageScrollerItem>
                        <MessageScrollerItem
                          className={alwaysDrawn}
                          messageId={`${question.id}-reply`}
                        >
                          <Message>
                            <MessageContent>
                              <ChatSteps isWaiting={isWaiting} parts={parts} />
                              {replies.map((reply) => {
                                const text = readText(reply);

                                return text === "" ? null : (
                                  <ChatReply
                                    key={reply.id}
                                    text={text}
                                    titles={found}
                                  />
                                );
                              })}
                              {titles.length > 0 ? (
                                <ChatTitles titles={titles} />
                              ) : null}
                              {isUnanswered ? (
                                <Marker>
                                  <MarkerContent>No answer yet.</MarkerContent>
                                  <Button
                                    onClick={askAgain}
                                    size="sm"
                                    variant="outline"
                                  >
                                    Try again
                                  </Button>
                                </Marker>
                              ) : null}
                            </MessageContent>
                          </Message>
                        </MessageScrollerItem>
                      </Fragment>
                    );
                  })}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              {/* Widens the tap area on a touch screen. The button is already positioned, which the touch-target utilities would undo. */}
              <MessageScrollerButton className="pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5" />
            </MessageScroller>
          </MessageScrollerProvider>
        )}
      </div>
      {error ? (
        <Alert variant="destructive">
          {/* The alert keeps 72px beside its text for the action. These buttons measure up to 79px with their inset, so the text gives up 8px more. */}
          <AlertTitle className="mr-2">
            {isTooLong(error)
              ? "This conversation is too long to continue"
              : "The answer did not arrive"}
          </AlertTitle>
          <AlertDescription className="mr-2">
            {isTooLong(error)
              ? "Start a new chat to keep asking."
              : "Chat may be unavailable right now."}
          </AlertDescription>
          <AlertAction>
            {isTooLong(error) ? (
              <Button
                className="touch-target"
                onClick={clear}
                size="xs"
                variant="outline"
              >
                New chat
              </Button>
            ) : (
              <Button
                className="touch-target"
                onClick={askAgain}
                size="xs"
                variant="outline"
              >
                Try again
              </Button>
            )}
          </AlertAction>
        </Alert>
      ) : null}
      {turns.length === 0 ? (
        // The padding leaves room for a suggestion's tap area on a touch screen, which the scroller would clip.
        <div className="-my-2 flex scroll-fade-x scrollbar-none gap-2 overflow-x-auto overscroll-x-contain py-2">
          {suggestions[page?.kind ?? "anywhere"].map((suggestion) => (
            <Button
              className="touch-target shrink-0"
              key={suggestion}
              onClick={() => {
                ask(suggestion);
              }}
              size="sm"
              variant="outline"
            >
              {suggestion}
            </Button>
          ))}
        </div>
      ) : null}
      <ChatComposer
        fieldRef={fieldRef}
        isReplying={isLoading}
        onSend={ask}
        onStop={stop}
        onTextChange={setDraft}
        text={draft}
      >
        {subject ? (
          <ChatSubject image={subject.image} label={subject.label} />
        ) : undefined}
      </ChatComposer>
      {/* TMDB asks every use of its where to watch data to credit JustWatch, and a reply can name a service at any point. The margin keeps the link's 44px tap area on a touch screen clear of the field above it. */}
      <a
        className="touch-target mt-0.5 flex items-center gap-1.5 self-start text-xs whitespace-nowrap text-muted-foreground"
        href={urls.JustWatch}
        rel="noreferrer"
        target="_blank"
      >
        Where to watch data from
        <span className="sr-only">JustWatch</span>
        {/* The yellow logo is unreadable on a light panel, so light mode shows the black one. Both files size themselves 300px wide, so the width is set here. */}
        <img
          alt=""
          className="h-2.5 w-16.5 dark:hidden"
          src={urls.JustWatchLogoBlack}
        />
        <img
          alt=""
          className="hidden h-2.5 w-16.5 dark:block"
          src={urls.JustWatchLogo}
        />
      </a>
    </div>
  );
};
