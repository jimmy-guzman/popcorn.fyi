import * as v from "valibot";

import { MovieOrderSchema, TvOrderSchema } from "./discover-order";
import { PageSchema } from "./pagination";

// About 100,000 tokens, where the model starts to bill input at five times the rate. The instructions, the tools, and the results a run adds come on top, so a conversation near the limit can still cross it.
const MAX_CHARACTERS = 400_000;

// The result @tanstack/ai writes for an approved call it has yet to run. The chat loop runs a call answered this way before the first model turn.
const PendingResultSchema = v.pipe(
  v.string(),
  v.parseJson(),
  v.looseObject({ pendingExecution: v.literal(true) }),
);

const ToolCallSchema = v.object({
  function: v.object({ arguments: v.string(), name: v.string() }),
  id: v.string(),
  type: v.literal("function"),
});

/**
 * The messages a browser sends: the visitor's turns, the assistant's replies,
 * and tool results, all as text. A system message could only come from a
 * client trying to replace the server's instructions, and an image part would
 * cost input tokens the character limit does not count. Parsing drops every
 * other field, such as metadata, so the chat loop reads only these.
 */
export const ChatMessagesSchema = v.pipe(
  v.array(
    v.variant("role", [
      v.object({
        content: v.string(),
        id: v.string(),
        role: v.literal("user"),
      }),
      v.object({
        // The model message an assistant turn becomes marks a turn with no text as null, as @tanstack/ai's own conversion does.
        content: v.optional(v.nullable(v.string()), null),
        id: v.string(),
        role: v.literal("assistant"),
        toolCalls: v.optional(v.array(ToolCallSchema)),
      }),
      v.object({
        content: v.pipe(
          v.string(),
          v.check((content) => !v.is(PendingResultSchema, content)),
        ),
        error: v.optional(v.string()),
        id: v.string(),
        role: v.literal("tool"),
        // @tanstack/ai counts a result as an answer only when its id is non-empty, so an empty id would leave its calls pending.
        toolCallId: v.pipe(v.string(), v.nonEmpty()),
      }),
    ]),
  ),
  v.minLength(1),
  // The chat loop runs every tool call without a result before the first model turn, uncounted by the turn limit, so a forged call is real spend.
  v.check((messages) => {
    const answered = new Set(
      messages.flatMap((message) =>
        message.role === "tool" ? [message.toolCallId] : [],
      ),
    );

    return messages
      .flatMap((message) =>
        message.role === "assistant" ? (message.toolCalls ?? []) : [],
      )
      .every((call) => answered.has(call.id));
  }),
);

const Id = v.pipe(v.number(), v.integer(), v.minValue(1));

const IsoDate = v.pipe(v.string(), v.isoDate());

/**
 * The page a visitor asks from: a title, a person, a collection, or the
 * filters, order, and page number of a discover page. Every field is a number,
 * a date, a code, or one of a fixed set of names, so no words from the browser
 * reach the model's instructions.
 */
export const ChatPageSchema = v.variant("kind", [
  v.object({
    id: Id,
    kind: v.picklist(["collection", "movie", "person", "tv"]),
  }),
  v.pipe(
    v.object({
      companyId: v.optional(Id),
      genreId: v.optional(Id),
      kind: v.literal("discover"),
      language: v.optional(v.pipe(v.string(), v.regex(/^[a-z]{2}$/u))),
      mediaType: v.picklist(["movie", "tv"]),
      page: v.optional(PageSchema),
      releasedFrom: v.optional(IsoDate),
      releasedTo: v.optional(IsoDate),
      serviceId: v.optional(Id),
      sortBy: v.optional(v.union([MovieOrderSchema, TvOrderSchema])),
      // The country the page looks for the service in, which a visitor can change.
      watchRegion: v.optional(v.pipe(v.string(), v.regex(/^[A-Z]{2}$/u))),
    }),
    // Movies and TV shows have orders of their own, and the tool refuses the other kind's.
    v.check(
      ({ mediaType, sortBy }) =>
        sortBy === undefined ||
        v.is(mediaType === "movie" ? MovieOrderSchema : TvOrderSchema, sortBy),
    ),
  ),
]);

export type ChatPage = v.InferOutput<typeof ChatPageSchema>;

/** A conversation short enough to send to the model. */
export const ChatLengthSchema = v.pipe(
  v.array(v.unknown()),
  v.check((messages) => JSON.stringify(messages).length <= MAX_CHARACTERS),
);
