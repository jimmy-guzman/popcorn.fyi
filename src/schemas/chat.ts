import * as v from "valibot";

const MAX_MESSAGES = 40;

// About 15,000 tokens, which bounds what one request can spend on input however long the conversation runs.
const MAX_CHARACTERS = 60_000;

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

/** A conversation short enough to send to the model. */
export const ChatLengthSchema = v.pipe(
  v.array(v.unknown()),
  v.maxLength(MAX_MESSAGES),
  v.check((messages) => JSON.stringify(messages).length <= MAX_CHARACTERS),
);
