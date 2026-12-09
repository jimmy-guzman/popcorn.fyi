import {
  chat,
  chatParamsFromRequest,
  maxIterations,
  toServerSentEventsResponse,
} from "@tanstack/ai";
import { createOpenRouterText } from "@tanstack/ai-openrouter";
import { createServerOnlyFn } from "@tanstack/react-start";
import * as v from "valibot";

import { region } from "@/config/region";
import { env } from "@/env";
import { ChatLengthSchema, ChatMessagesSchema } from "@/schemas/chat";
import { describeGenres, discoverTitles } from "@/tools/discover-titles";
import { findKeywords } from "@/tools/find-keywords";
import { findPeople } from "@/tools/find-people";
import { findServices } from "@/tools/find-services";
import { findTitles } from "@/tools/find-titles";
import { getTitle } from "@/tools/get-title";
import { listPersonCredits } from "@/tools/list-person-credits";
import { recommendTitles } from "@/tools/recommend-titles";

// The endpoint is public, so each request's spend is bounded here: the turns the model may take, and the length of each reply. A discovery request can need a lookup turn per filter before it searches.
const MAX_MODEL_TURNS = 6;
const MAX_REPLY_TOKENS = 600;

const describeAssistant = (today: string) =>
  `You help visitors of popcorn.fyi find movies and TV shows to watch.

- Name a title or a person only when a tool result in this conversation returned it. When you remember one, confirm it with find_titles or find_people before you name it.
- State cast, crew, plot, runtime, ratings, and where to watch only from tool results. When no tool can answer, say so.
- Point out the few titles that fit the request best, in one to three short sentences.
- Write plain sentences. Never use markdown, asterisks, bullets, or headings.
- When a request is not about movies, TV shows, or the people who make them, decline in one sentence.

Today is ${today}. Where to watch covers this country: ${region.name}.`;

/**
 * Answers a chat request with a stream of the model's reply and the tool
 * results it used. Responds 400 for a message the browser client never sends
 * and 413 for a conversation past the length limit. Throws a 400 response,
 * which Start sends as the answer, for a body that is not a chat request.
 */
export const answerChat = createServerOnlyFn(async (request: Request) => {
  const { messages, runId, threadId } = await chatParamsFromRequest(request);
  const parsed = v.safeParse(ChatMessagesSchema, messages);

  if (!parsed.success) {
    return new Response("Unsupported message", { status: 400 });
  }

  if (!v.is(ChatLengthSchema, parsed.output)) {
    return new Response("Conversation too long", { status: 413 });
  }

  const abortController = new AbortController();

  const stream = chat({
    abortController,
    adapter: createOpenRouterText(
      "anthropic/claude-haiku-5.5",
      env.OPENROUTER_API_KEY,
    ),
    agentLoopStrategy: maxIterations(MAX_MODEL_TURNS),
    messages: parsed.output,
    modelOptions: { maxCompletionTokens: MAX_REPLY_TOKENS },
    runId,
    systemPrompts: [
      describeAssistant(new Date().toISOString().slice(0, 10)),
      await describeGenres(),
    ],
    threadId,
    tools: [
      findTitles,
      findPeople,
      findKeywords,
      findServices,
      discoverTitles,
      recommendTitles,
      getTitle,
      listPersonCredits,
    ],
  });

  return toServerSentEventsResponse(stream, { abortController });
});
