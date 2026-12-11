import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";
import { render, screen } from "@/testing/utils";

import { ChatClear } from "./chat-clear";
import { ChatProvider } from "./chat-provider";
import { ChatThread } from "./chat-thread";

describe(ChatClear, () => {
  it("should offer nothing to clear before the visitor asks", async () => {
    await render(
      <ChatProvider>
        <ChatClear />
        <ChatThread />
      </ChatProvider>,
    );

    expect(
      screen.queryByRole("button", { name: "New chat" }),
    ).not.toBeInTheDocument();
  });

  it("should throw the conversation away", async () => {
    server.use(
      http.post(
        "*/api/chat",
        () =>
          new HttpResponse(
            [
              { runId: "run-1", threadId: "thread-1", type: "RUN_STARTED" },
              {
                messageId: "reply-1",
                role: "assistant",
                type: "TEXT_MESSAGE_START",
              },
              {
                delta: "Heat (1995) was directed by Michael Mann.",
                messageId: "reply-1",
                type: "TEXT_MESSAGE_CONTENT",
              },
              { messageId: "reply-1", type: "TEXT_MESSAGE_END" },
              { runId: "run-1", threadId: "thread-1", type: "RUN_FINISHED" },
            ]
              .map((event) => `data: ${JSON.stringify(event)}\n\n`)
              .join(""),
            { headers: { "content-type": "text/event-stream" } },
          ),
      ),
    );

    const { user } = await render(
      <ChatProvider>
        <ChatClear />
        <ChatThread />
      </ChatProvider>,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Who directed Heat?{Enter}",
    );
    await screen.findByText("Heat (1995) was directed by Michael Mann.");
    await user.click(screen.getByRole("button", { name: "New chat" }));

    expect(
      screen.queryByText("Heat (1995) was directed by Michael Mann."),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Find something to watch")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "New chat" }),
    ).not.toBeInTheDocument();
  });
});
