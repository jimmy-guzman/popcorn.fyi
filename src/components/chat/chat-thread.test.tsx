import { delay, http, HttpResponse } from "msw";
import * as v from "valibot";

import { ChatMessagesSchema } from "@/schemas/chat";
import { server } from "@/testing/mocks/server";
import { render, screen, waitFor } from "@/testing/utils";

import { ChatProvider } from "./chat-provider";
import { ChatThread } from "./chat-thread";

// The endpoint answers with server-sent events, one JSON event per data line.
const streamEvents = (events: object[]) =>
  new HttpResponse(
    events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""),
    { headers: { "content-type": "text/event-stream" } },
  );

const reply = (text: string) => [
  { runId: "run-1", threadId: "thread-1", type: "RUN_STARTED" },
  { messageId: "reply-1", role: "assistant", type: "TEXT_MESSAGE_START" },
  { delta: text, messageId: "reply-1", type: "TEXT_MESSAGE_CONTENT" },
  { messageId: "reply-1", type: "TEXT_MESSAGE_END" },
  { runId: "run-1", threadId: "thread-1", type: "RUN_FINISHED" },
];

describe(ChatThread, () => {
  it("should show the reply to a question", async () => {
    server.use(
      http.post("*/api/chat", () =>
        streamEvents(reply("Heat (1995) was directed by Michael Mann.")),
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Who directed Heat?{Enter}",
    );

    expect(screen.getByText("Who directed Heat?")).toBeInTheDocument();
    await expect(
      screen.findByText("Heat (1995) was directed by Michael Mann."),
    ).resolves.toBeInTheDocument();
  });

  it("should link a title from the reply and from a poster below it", async () => {
    server.use(
      http.post("*/api/chat", () =>
        streamEvents([
          { runId: "run-1", threadId: "thread-1", type: "RUN_STARTED" },
          {
            parentMessageId: "calls-1",
            toolCallId: "call-1",
            toolCallName: "find_titles",
            type: "TOOL_CALL_START",
          },
          {
            delta: '{"query":"heist"}',
            toolCallId: "call-1",
            type: "TOOL_CALL_ARGS",
          },
          { toolCallId: "call-1", type: "TOOL_CALL_END" },
          {
            content: JSON.stringify([
              {
                id: 949,
                mediaType: "movie",
                name: "Heat",
                releaseDate: "1995-12-15",
              },
              {
                id: 8195,
                mediaType: "movie",
                name: "Ronin",
                releaseDate: "1998-09-25",
              },
            ]),
            messageId: "calls-1",
            toolCallId: "call-1",
            type: "TOOL_CALL_RESULT",
          },
          {
            messageId: "reply-1",
            role: "assistant",
            type: "TEXT_MESSAGE_START",
          },
          {
            delta: "[Ronin](/movies/8195) is the one to watch.",
            messageId: "reply-1",
            type: "TEXT_MESSAGE_CONTENT",
          },
          { messageId: "reply-1", type: "TEXT_MESSAGE_END" },
          { runId: "run-1", threadId: "thread-1", type: "RUN_FINISHED" },
        ]),
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "A heist movie{Enter}",
    );

    await screen.findByText("is the one to watch.");

    // The words in the reply and the poster below it both lead to the title.
    expect(
      screen
        .getAllByRole("link", { name: "Ronin" })
        .map((link) => link.getAttribute("href")),
    ).toStrictEqual(["/movies/8195", "/movies/8195"]);
    expect(
      screen.queryByRole("link", { name: "Heat" }),
    ).not.toBeInTheDocument();
  });

  it("should list the lookups behind a reply when the visitor opens its steps", async () => {
    server.use(
      http.post("*/api/chat", () =>
        streamEvents([
          { runId: "run-1", threadId: "thread-1", type: "RUN_STARTED" },
          {
            parentMessageId: "calls-1",
            toolCallId: "call-1",
            toolCallName: "find_titles",
            type: "TOOL_CALL_START",
          },
          {
            delta: '{"query":"Ronin"}',
            toolCallId: "call-1",
            type: "TOOL_CALL_ARGS",
          },
          { toolCallId: "call-1", type: "TOOL_CALL_END" },
          {
            content: JSON.stringify([
              {
                id: 8195,
                mediaType: "movie",
                name: "Ronin",
                releaseDate: "1998-09-25",
              },
            ]),
            messageId: "calls-1",
            toolCallId: "call-1",
            type: "TOOL_CALL_RESULT",
          },
          {
            parentMessageId: "calls-1",
            toolCallId: "call-2",
            toolCallName: "discover_titles",
            type: "TOOL_CALL_START",
          },
          {
            delta: '{"mediaType":"movie"}',
            toolCallId: "call-2",
            type: "TOOL_CALL_ARGS",
          },
          { toolCallId: "call-2", type: "TOOL_CALL_END" },
          {
            content: JSON.stringify({ titles: [], total: 0 }),
            messageId: "calls-1",
            toolCallId: "call-2",
            type: "TOOL_CALL_RESULT",
          },
          {
            messageId: "reply-1",
            role: "assistant",
            type: "TEXT_MESSAGE_START",
          },
          {
            delta: "Ronin is the one to watch.",
            messageId: "reply-1",
            type: "TEXT_MESSAGE_CONTENT",
          },
          { messageId: "reply-1", type: "TEXT_MESSAGE_END" },
          { runId: "run-1", threadId: "thread-1", type: "RUN_FINISHED" },
        ]),
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "A heist movie{Enter}",
    );

    await user.click(
      await screen.findByRole("button", { name: "Searched TMDB in 2 steps" }),
    );

    expect(screen.getByText('Looked up "Ronin"')).toBeVisible();
    expect(screen.getByText("Browsed TMDB")).toBeVisible();
  });

  it("should say in the steps line when a lookup failed", async () => {
    server.use(
      http.post("*/api/chat", () =>
        streamEvents([
          { runId: "run-1", threadId: "thread-1", type: "RUN_STARTED" },
          {
            parentMessageId: "calls-1",
            toolCallId: "call-1",
            toolCallName: "find_titles",
            type: "TOOL_CALL_START",
          },
          {
            delta: '{"query":"Ronin"}',
            toolCallId: "call-1",
            type: "TOOL_CALL_ARGS",
          },
          { toolCallId: "call-1", type: "TOOL_CALL_END" },
          {
            messageId: "reply-1",
            role: "assistant",
            type: "TEXT_MESSAGE_START",
          },
          {
            delta: "I could not find it.",
            messageId: "reply-1",
            type: "TEXT_MESSAGE_CONTENT",
          },
          { messageId: "reply-1", type: "TEXT_MESSAGE_END" },
          { runId: "run-1", threadId: "thread-1", type: "RUN_FINISHED" },
        ]),
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Find Ronin{Enter}",
    );

    await user.click(
      await screen.findByRole("button", {
        name: "Searched TMDB in 1 step, 1 failed",
      }),
    );

    expect(screen.getByText('Failed to look up "Ronin"')).toBeVisible();
  });

  it("should credit JustWatch for where to watch data", async () => {
    await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    expect(
      screen.getByRole("link", { name: "Where to watch data from JustWatch" }),
    ).toHaveAttribute("href", "https://www.justwatch.com");
  });

  it("should put the visitor in the field when they click the subject above it", async () => {
    const { user } = await render(
      <ChatProvider>
        <ChatThread page={{ kind: "discover", mediaType: "movie" }} />
      </ChatProvider>,
    );

    await user.click(await screen.findByText("Discover movies"));

    expect(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
    ).toHaveFocus();
  });

  it("should name the lookup under way and keep the steps closed", async () => {
    const encoder = new TextEncoder();

    server.use(
      http.post(
        "*/api/chat",
        () =>
          new HttpResponse(
            // The stream stays open, as it does while a tool runs.
            new ReadableStream({
              start: (controller) => {
                for (const event of [
                  { runId: "run-1", threadId: "thread-1", type: "RUN_STARTED" },
                  {
                    parentMessageId: "calls-1",
                    toolCallId: "call-1",
                    toolCallName: "find_titles",
                    type: "TOOL_CALL_START",
                  },
                  {
                    delta: '{"query":"Ronin"}',
                    toolCallId: "call-1",
                    type: "TOOL_CALL_ARGS",
                  },
                  { toolCallId: "call-1", type: "TOOL_CALL_END" },
                ]) {
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify(event)}\n\n`),
                  );
                }
              },
            }),
            { headers: { "content-type": "text/event-stream" } },
          ),
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Find Ronin{Enter}",
    );

    await expect(
      screen.findByRole("button", {
        expanded: false,
        name: 'Looking up "Ronin"',
      }),
    ).resolves.toBeInTheDocument();
  });

  it("should keep the reply coming when the visitor double-clicks send", async () => {
    server.use(
      http.post("*/api/chat", async () => {
        // The reply is still on its way when the second click lands.
        await delay(100);

        return streamEvents(reply("Heat (1995) was directed by Michael Mann."));
      }),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Who directed Heat?",
    );
    await user.dblClick(screen.getByRole("button", { name: "Send" }));

    await expect(
      screen.findByText("Heat (1995) was directed by Michael Mann."),
    ).resolves.toBeInTheDocument();
  });

  it("should return to the field after sending with the button", async () => {
    server.use(
      http.post("*/api/chat", () =>
        streamEvents(reply("Heat (1995) was directed by Michael Mann.")),
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    const field = screen.getByRole("textbox", {
      name: "Ask about movies and TV shows",
    });

    await user.type(field, "Who directed Heat?");
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(field).toHaveFocus();
  });

  it("should offer to ask again after the visitor stops a reply", async () => {
    const asked: unknown[] = [];

    server.use(
      http.post(
        "*/api/chat",
        async ({ request }) => {
          asked.push(await request.json());

          // The stream stays open, as it does while the model thinks.
          return new HttpResponse(new ReadableStream(), {
            headers: { "content-type": "text/event-stream" },
          });
        },
        { once: true },
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Who directed Heat?{Enter}",
    );
    await user.click(await screen.findByRole("button", { name: "Stop" }));

    await expect(
      screen.findByText("No answer yet."),
    ).resolves.toBeInTheDocument();

    server.use(
      http.post("*/api/chat", async ({ request }) => {
        asked.push(await request.json());

        return streamEvents(reply("Heat (1995) was directed by Michael Mann."));
      }),
    );

    await user.click(screen.getByRole("button", { name: "Try again" }));

    await expect(
      screen.findByText("Heat (1995) was directed by Michael Mann."),
    ).resolves.toBeInTheDocument();
    expect(screen.queryByText("No answer yet.")).not.toBeInTheDocument();
    expect(asked).toMatchObject([
      { messages: [{ role: "user" }] },
      { messages: [{ role: "user" }] },
    ]);
  });

  it("should send a conversation the endpoint accepts after the visitor stops a lookup", async () => {
    const encoder = new TextEncoder();
    const asked: unknown[] = [];

    server.use(
      http.post(
        "*/api/chat",
        () =>
          new HttpResponse(
            // The stream stays open, as it does while a tool runs.
            new ReadableStream({
              start: (controller) => {
                for (const event of [
                  { runId: "run-1", threadId: "thread-1", type: "RUN_STARTED" },
                  {
                    parentMessageId: "calls-1",
                    toolCallId: "call-1",
                    toolCallName: "find_titles",
                    type: "TOOL_CALL_START",
                  },
                  {
                    delta: '{"query":"Heat"}',
                    toolCallId: "call-1",
                    type: "TOOL_CALL_ARGS",
                  },
                  { toolCallId: "call-1", type: "TOOL_CALL_END" },
                  {
                    content: JSON.stringify([
                      { id: 949, mediaType: "movie", name: "Heat" },
                    ]),
                    messageId: "calls-1",
                    toolCallId: "call-1",
                    type: "TOOL_CALL_RESULT",
                  },
                  {
                    parentMessageId: "calls-1",
                    toolCallId: "call-2",
                    toolCallName: "find_titles",
                    type: "TOOL_CALL_START",
                  },
                  {
                    delta: '{"query":"Ronin"}',
                    toolCallId: "call-2",
                    type: "TOOL_CALL_ARGS",
                  },
                  { toolCallId: "call-2", type: "TOOL_CALL_END" },
                ]) {
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify(event)}\n\n`),
                  );
                }
              },
            }),
            { headers: { "content-type": "text/event-stream" } },
          ),
        { once: true },
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    const field = screen.getByRole("textbox", {
      name: "Ask about movies and TV shows",
    });

    await user.type(field, "Heat or Ronin?{Enter}");
    await screen.findByRole("button", { name: 'Looking up "Ronin"' });
    await user.click(screen.getByRole("button", { name: "Stop" }));
    await screen.findByText("No answer yet.");

    server.use(
      http.post("*/api/chat", async ({ request }) => {
        asked.push(await request.json());

        return streamEvents(reply("Heat (1995) was directed by Michael Mann."));
      }),
    );

    await user.type(field, "Who directed Heat?{Enter}");
    await screen.findByText("Heat (1995) was directed by Michael Mann.");

    const { messages } = v.parse(
      v.object({ messages: ChatMessagesSchema }),
      asked[0],
    );

    // The lookup that finished stays, and the one the visitor stopped is gone.
    expect(
      messages.flatMap((message) =>
        message.role === "assistant"
          ? (message.toolCalls ?? []).map((call) => call.id)
          : [],
      ),
    ).toStrictEqual(["call-1"]);
  });

  it("should leave a reply out of the next request when the visitor stops its only lookup", async () => {
    const encoder = new TextEncoder();
    const asked: unknown[] = [];

    server.use(
      http.post(
        "*/api/chat",
        () =>
          new HttpResponse(
            // The stream stays open, as it does while a tool runs.
            new ReadableStream({
              start: (controller) => {
                for (const event of [
                  { runId: "run-1", threadId: "thread-1", type: "RUN_STARTED" },
                  {
                    parentMessageId: "calls-1",
                    toolCallId: "call-1",
                    toolCallName: "find_titles",
                    type: "TOOL_CALL_START",
                  },
                  {
                    delta: '{"query":"Ronin"}',
                    toolCallId: "call-1",
                    type: "TOOL_CALL_ARGS",
                  },
                  { toolCallId: "call-1", type: "TOOL_CALL_END" },
                ]) {
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify(event)}\n\n`),
                  );
                }
              },
            }),
            { headers: { "content-type": "text/event-stream" } },
          ),
        { once: true },
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    const field = screen.getByRole("textbox", {
      name: "Ask about movies and TV shows",
    });

    await user.type(field, "Find Ronin{Enter}");
    await screen.findByRole("button", { name: 'Looking up "Ronin"' });
    await user.click(screen.getByRole("button", { name: "Stop" }));
    await screen.findByText("No answer yet.");

    server.use(
      http.post("*/api/chat", async ({ request }) => {
        asked.push(await request.json());

        return streamEvents(reply("Heat (1995) was directed by Michael Mann."));
      }),
    );

    await user.type(field, "Who directed Heat?{Enter}");
    await screen.findByText("Heat (1995) was directed by Michael Mann.");

    expect(asked).toMatchObject([
      { messages: [{ role: "user" }, { role: "user" }] },
    ]);
  });

  it("should retry a question with the page it was asked from", async () => {
    const sent: unknown[] = [];

    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ result: { id: 949, title: "Heat" } }),
      ),
      http.post("*/api/chat", async ({ request }) => {
        sent.push(await request.json());

        return new HttpResponse("Unavailable", { status: 500 });
      }),
    );

    const { unmount, user } = await render(
      <ChatProvider>
        <ChatThread page={{ id: 949, kind: "movie" }} />
      </ChatProvider>,
    );

    await user.click(
      screen.getByRole("button", { name: "Where can I watch this?" }),
    );
    await screen.findByText("The answer did not arrive");

    unmount();

    // Tab storage brings the question back on another title's page.
    const { user: later } = await render(
      <ChatProvider>
        <ChatThread page={{ id: 8195, kind: "movie" }} />
      </ChatProvider>,
    );

    await later.click(await screen.findByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(sent).toMatchObject([
        { forwardedProps: { page: { id: 949, kind: "movie" } } },
        { forwardedProps: { page: { id: 949, kind: "movie" } } },
      ]);
    });
  });

  it("should hold the conversation in a log for screen readers", async () => {
    server.use(
      http.post("*/api/chat", () =>
        streamEvents(reply("Heat (1995) was directed by Michael Mann.")),
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Who directed Heat?{Enter}",
    );

    const log = await screen.findByRole("log");

    await waitFor(() => {
      expect(log).toHaveTextContent(
        "Heat (1995) was directed by Michael Mann.",
      );
    });
  });

  it("should bring the conversation back when the page loads again", async () => {
    server.use(
      http.post("*/api/chat", () =>
        streamEvents(reply("Heat was directed by Michael Mann.")),
      ),
    );

    const { unmount, user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Who directed Heat?{Enter}",
    );
    await screen.findByText("Heat was directed by Michael Mann.");

    unmount();

    await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await expect(
      screen.findByText("Heat was directed by Michael Mann."),
    ).resolves.toBeInTheDocument();
    expect(screen.getByText("Who directed Heat?")).toBeInTheDocument();
  });

  it("should name the page above the field and send it with a suggestion", async () => {
    const sent: unknown[] = [];

    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: {
            id: 949,
            poster_path: "/heat.jpg",
            release_date: "1995-12-15",
            title: "Heat",
          },
        }),
      ),
      http.post("*/api/chat", async ({ request }) => {
        sent.push(await request.json());

        return streamEvents(reply("Heat (1995) is on Netflix."));
      }),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread page={{ id: 949, kind: "movie" }} />
      </ChatProvider>,
    );

    await user.click(
      screen.getByRole("button", { name: "Where can I watch this?" }),
    );

    await expect(
      screen.findByText("Heat (1995) is on Netflix."),
    ).resolves.toBeInTheDocument();
    expect(screen.getByText("Asking about")).toBeInTheDocument();
    expect(screen.getByText("Heat (1995)")).toBeInTheDocument();
    expect(sent).toMatchObject([
      {
        forwardedProps: { page: { id: 949, kind: "movie" } },
        messages: [{ role: "user" }],
      },
    ]);
  });

  it("should name a discover page by its heading", async () => {
    await render(
      <ChatProvider>
        <ChatThread page={{ genreId: 35, kind: "discover", mediaType: "tv" }} />
      </ChatProvider>,
    );

    await expect(
      screen.findByText("Discover TV shows"),
    ).resolves.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Which of these are rated best?" }),
    ).toBeInTheDocument();
  });

  it("should show no subject on a page the assistant is not told about", async () => {
    await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    expect(
      screen.getByRole("button", { name: "Shows like Severance" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Asking about")).not.toBeInTheDocument();
  });

  it("should ask the question again when the visitor retries a failed answer", async () => {
    server.use(
      http.post(
        "*/api/chat",
        () => new HttpResponse("Unavailable", { status: 500 }),
        { once: true },
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Who directed Heat?{Enter}",
    );

    await expect(
      screen.findByText("The answer did not arrive"),
    ).resolves.toBeInTheDocument();

    server.use(
      http.post("*/api/chat", () =>
        streamEvents(reply("Heat (1995) was directed by Michael Mann.")),
      ),
    );

    await user.click(screen.getByRole("button", { name: "Try again" }));

    await expect(
      screen.findByText("Heat (1995) was directed by Michael Mann."),
    ).resolves.toBeInTheDocument();
    expect(screen.getAllByText("Who directed Heat?")).toHaveLength(1);
    expect(
      screen.queryByText("The answer did not arrive"),
    ).not.toBeInTheDocument();
  });

  it("should offer a retry when the answer fails partway through", async () => {
    server.use(
      http.post("*/api/chat", () =>
        streamEvents([
          { runId: "run-1", threadId: "thread-1", type: "RUN_STARTED" },
          {
            messageId: "reply-1",
            role: "assistant",
            type: "TEXT_MESSAGE_START",
          },
          {
            delta: "Heat (1995) was dir",
            messageId: "reply-1",
            type: "TEXT_MESSAGE_CONTENT",
          },
          {
            message: "The model reached the token limit before it finished",
            type: "RUN_ERROR",
          },
        ]),
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Who directed Heat?{Enter}",
    );

    await expect(
      screen.findByText("The answer did not arrive"),
    ).resolves.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
  });

  it("should clear a conversation that is too long to continue", async () => {
    server.use(
      http.post(
        "*/api/chat",
        () => new HttpResponse("Conversation too long", { status: 413 }),
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Who directed Heat?{Enter}",
    );

    await expect(
      screen.findByText("This conversation is too long to continue"),
    ).resolves.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "New chat" }));

    expect(screen.queryByText("Who directed Heat?")).not.toBeInTheDocument();
    expect(screen.getByText("Find something to watch")).toBeInTheDocument();
  });
});
