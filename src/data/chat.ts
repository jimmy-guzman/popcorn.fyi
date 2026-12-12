import type { ChatMiddleware } from "@tanstack/ai";
import {
  chat,
  chatParamsFromRequest,
  EventType,
  maxIterations,
  toServerSentEventsResponse,
} from "@tanstack/ai";
import { createOpenRouterText } from "@tanstack/ai-openrouter";
import { createServerOnlyFn } from "@tanstack/react-start";
import { isNonNullish, isTruthy } from "remeda";
import * as v from "valibot";

import { region } from "@/config/region";
import { getCollection } from "@/data/collection";
import { getMovieDetails } from "@/data/movie/details";
import { getPersonDetails } from "@/data/people/details";
import { getTvDetails } from "@/data/tv/details";
import { env } from "@/env";
import { TmdbError } from "@/integrations/tmdb/error";
import { year } from "@/lib/date";
import type { ChatPage } from "@/schemas/chat";
import {
  ChatLengthSchema,
  ChatMessagesSchema,
  ChatPageSchema,
} from "@/schemas/chat";
import { describeGenres, discoverTitles } from "@/tools/discover-titles";
import { findKeywords } from "@/tools/find-keywords";
import { findPeople } from "@/tools/find-people";
import { findServices } from "@/tools/find-services";
import { findTitles } from "@/tools/find-titles";
import { getTitle } from "@/tools/get-title";
import { listCollectionMovies } from "@/tools/list-collection-movies";
import { listPersonCredits } from "@/tools/list-person-credits";
import { recommendTitles } from "@/tools/recommend-titles";

// The endpoint is public, so each request's spend is bounded here: the turns the model may take, and the tokens of each turn. A discovery request can need a lookup turn per filter before it searches.
const MAX_MODEL_TURNS = 6;

// Vercel refuses a request past 4.5 MB before this code runs. The same limit here holds on any other host, where the body would otherwise be read into memory whatever its size.
const MAX_BODY_BYTES = 4_500_000;

// The model thinks before it writes, and its thinking counts against this limit and cannot be turned off. A turn of a hard question measured up to 927 tokens, so the limit leaves about four times that.
const MAX_TURN_TOKENS = 4000;

const answerOnLastTurn: ChatMiddleware = {
  name: "answer-on-last-turn",
  // One more tool call on the last turn would end the run with no reply. Taking the tools away is not enough: without the instruction the model stops without writing.
  onConfig: ({ iteration, phase }, { systemPrompts }) =>
    phase === "beforeModel" && iteration === MAX_MODEL_TURNS - 1
      ? {
          systemPrompts: [
            ...systemPrompts,
            "This is your last turn and you have no tools left. Answer now from the tool results you have, and say what you could not find.",
          ],
          toolChoice: "none",
        }
      : undefined,
};

const failWithoutAnswer: ChatMiddleware = {
  name: "fail-without-answer",
  // A turn can end with no reply: cut off at the token limit, which thinking alone can use up, cut off by the provider, stopped with nothing written, or still calling tools on the last turn. The throw fails the stream, so the visitor sees an error they can retry where the reply would be blank or half a sentence.
  onChunk: ({ accumulatedContent, iteration }, chunk) => {
    if (chunk.type !== EventType.RUN_FINISHED) {
      return;
    }

    if (chunk.finishReason === "length") {
      throw new Error("The model reached the token limit before it finished");
    }

    // The adapter reports a failure upstream of OpenRouter under this reason too.
    if (chunk.finishReason === "content_filter") {
      throw new Error("The provider cut the reply off before it finished");
    }

    if (chunk.finishReason === "stop" && accumulatedContent.trim() === "") {
      throw new Error("The model stopped without writing a reply");
    }

    if (
      chunk.finishReason === "tool_calls" &&
      iteration === MAX_MODEL_TURNS - 1
    ) {
      throw new Error("The model used its last turn on a tool call");
    }
  },
};

const describeAssistant = (today: string) =>
  `You help visitors of popcorn.fyi find movies and TV shows to watch.

- Name a title or a person only when a tool result in this conversation returned it. When you remember one, confirm it with find_titles or find_people before you name it.
- For a mood or a taste, such as silly, cozy, or mind-bending, recall the titles that fit and confirm each with find_titles. discover_titles has no filter for a mood and lists what is popular this week, so it suits a request with a genre, a year, a person, a keyword, or a service.
- State cast, crew, plot, runtime, ratings, and where to watch only from tool results. When no tool can answer, say so. Leave out what you did not look up, and offer to look something up only when the visitor seems to want it.
- Point out the few titles that fit the request best. Keep a reply short: one to three sentences, or a list of up to five titles with a few words on each.
- Write every title as a markdown link to its page on this site, with the id from its tool result: [Heat](/movies/949) for a movie, [The Wire](/tv-shows/1438) for a TV show. The link text is the name, or a phrase such as "the 1934 version" when several titles share a name. Link nothing else.
- The page shows a reply as markdown. Use a list or bold when it helps, and no headings, tables, images, or code.
- When a request is not about movies, TV shows, or the people who make them, decline in one sentence.

Today is ${today}. Where to watch covers this country: ${region.name}.`;

const subjects = {
  collection: async (id: number) => {
    const collection = await getCollection(id);

    return { date: undefined, label: "collection", name: collection.name };
  },
  movie: async (id: number) => {
    const movie = await getMovieDetails(id);

    return { date: movie.release_date, label: "movie", name: movie.title };
  },
  person: async (id: number) => {
    const person = await getPersonDetails(id);

    return { date: undefined, label: "person", name: person.name };
  },
  tv: async (id: number) => {
    const show = await getTvDetails(id);

    return { date: show.first_air_date, label: "TV show", name: show.name };
  },
};

type DiscoverPage = Extract<ChatPage, { kind: "discover" }>;

/** Tells the model the filters, order, and page number of a discover page, as the arguments that list the same titles. */
const describeFilters = ({
  companyId,
  genreId,
  language,
  mediaType,
  page,
  releasedFrom,
  releasedTo,
  serviceId,
  sortBy,
  watchRegion,
}: DiscoverPage) => {
  const filters = JSON.stringify({
    companyIds: isNonNullish(companyId) ? [companyId] : undefined,
    genreIds: isNonNullish(genreId) ? [genreId] : undefined,
    mediaType,
    originalLanguage: language,
    page,
    releasedFrom,
    releasedTo,
    serviceIds: isNonNullish(serviceId) ? [serviceId] : undefined,
    // The page's country matters only to its service filter.
    serviceRegion: isNonNullish(serviceId) ? watchRegion : undefined,
    sortBy,
  });

  return `The visitor is asking from a page that lists ${mediaType === "movie" ? "movies" : "TV shows"} by filter. Its filters, order, and page number, as discover_titles takes them: ${filters}. When they say "these" or "this list" without naming anything, they mean the titles on that page. Call discover_titles with exactly those arguments before you answer about them, and the results are the titles the visitor sees, in the order they see them. Pick among those results yourself when the question is which of them is best, newest, or fits a description. For more of the same list, keep the other arguments and pass the next page. Change the filters or the order, and leave out the page, only when the visitor asks for titles this list does not have. When that finds nothing, go back to the page's.`;
};

/** Names the page a visitor asks from, so the model knows what "this" means. Throws when TMDB fails or has no such id. */
const describePage = async (page: ChatPage) => {
  if (page.kind === "discover") {
    return describeFilters(page);
  }

  const { id, kind } = page;
  const { date, label, name } = await subjects[kind](id);

  if (!isTruthy(name)) {
    throw new Error(`TMDB returned no name for ${label} ${id}`);
  }

  const released = isTruthy(date) ? ` (${year(date)})` : "";

  return `The visitor is asking from the page of the ${label} ${name}${released}, whose id is ${id}. When they say "this", "it", "he", "she", or "they" without naming anyone, they mean that ${label}. You can name it and pass its id to a tool without looking it up.`;
};

/** Names the page a visitor asks from, or returns `null` when TMDB has no such id. Throws when TMDB fails. */
const describeKnownPage = async (page: ChatPage) => {
  try {
    return await describePage(page);
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) {
      return null;
    }

    throw error;
  }
};

/** Reads a request's body as text, or returns nothing once the body passes the byte limit. */
const readBodyWithinLimit = async (request: Request) => {
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";

  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;

    // Leaving the loop cancels the stream, so the rest of an oversized body is never read.
    if (size > MAX_BODY_BYTES) {
      break;
    }

    text += decoder.decode(chunk, { stream: true });
  }

  return size > MAX_BODY_BYTES ? undefined : text + decoder.decode();
};

/**
 * Answers a chat request with a stream of the model's reply and the tool
 * results it used. Responds 400 for a message or a page the browser client
 * never sends, and 413 for a conversation past the length limit or a body past
 * the byte limit. Throws a 400 response, which Start sends as the answer, for a
 * body that is not a chat request.
 */
export const answerChat = createServerOnlyFn(async (request: Request) => {
  const body = await readBodyWithinLimit(request);

  if (body === undefined) {
    return new Response("Conversation too long", { status: 413 });
  }

  // The library reads a request's whole body itself, so it gets one that is already within the limit.
  const { forwardedProps, messages, runId, threadId } =
    await chatParamsFromRequest(
      new Request(request.url, { body, method: "POST" }),
    );

  const parsed = v.safeParse(ChatMessagesSchema, messages);

  if (!parsed.success) {
    return new Response("Unsupported message", { status: 400 });
  }

  const page = v.safeParse(v.optional(ChatPageSchema), forwardedProps.page);

  if (!page.success) {
    return new Response("Unsupported page", { status: 400 });
  }

  if (!v.is(ChatLengthSchema, parsed.output)) {
    return new Response("Conversation too long", { status: 413 });
  }

  const pageDescription = isNonNullish(page.output)
    ? await describeKnownPage(page.output)
    : undefined;

  // The browser leaves a page TMDB cannot find out of the request, so an id TMDB does not know never comes from it.
  if (pageDescription === null) {
    return new Response("Unknown page", { status: 400 });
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
    middleware: [answerOnLastTurn, failWithoutAnswer],
    modelOptions: { maxCompletionTokens: MAX_TURN_TOKENS },
    runId,
    systemPrompts: [
      describeAssistant(new Date().toISOString().slice(0, 10)),
      await describeGenres(),
      ...(isNonNullish(pageDescription) ? [pageDescription] : []),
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
      listCollectionMovies,
    ],
  });

  return toServerSentEventsResponse(stream, { abortController });
});
