import type { UIMessage } from "@tanstack/ai-react";

import { render, screen } from "@/testing/utils";

import { ChatTitles, collectTitles } from "./chat-titles";

describe(collectTitles, () => {
  it("should collect the titles of a list result and a single result once each", () => {
    const messages: UIMessage[] = [
      {
        id: "1",
        parts: [
          {
            arguments: "{}",
            id: "call-1",
            name: "find_titles",
            output: [
              {
                id: 949,
                mediaType: "movie",
                name: "Heat",
                releaseDate: "1995-12-15",
              },
              {
                id: 1438,
                mediaType: "tv",
                name: "The Wire",
                releaseDate: "2002-06-02",
              },
            ],
            state: "input-complete",
            type: "tool-call",
          },
          {
            arguments: "{}",
            id: "call-2",
            name: "get_title",
            output: {
              id: 949,
              mediaType: "movie",
              name: "Heat",
              releaseDate: "1995-12-15",
            },
            state: "input-complete",
            type: "tool-call",
          },
        ],
        role: "assistant",
      },
    ];

    expect(collectTitles(messages)).toStrictEqual([
      { id: 949, mediaType: "movie", name: "Heat", releaseDate: "1995-12-15" },
      {
        id: 1438,
        mediaType: "tv",
        name: "The Wire",
        releaseDate: "2002-06-02",
      },
    ]);
  });

  it("should collect the titles of a result that says how many there are in all", () => {
    const messages: UIMessage[] = [
      {
        id: "1",
        parts: [
          {
            arguments: "{}",
            id: "call-1",
            name: "discover_titles",
            output: {
              titles: [
                {
                  id: 396_535,
                  mediaType: "movie",
                  name: "Train to Busan",
                  releaseDate: "2016-07-20",
                },
              ],
              total: 86,
            },
            state: "input-complete",
            type: "tool-call",
          },
        ],
        role: "assistant",
      },
    ];

    expect(collectTitles(messages)).toStrictEqual([
      {
        id: 396_535,
        mediaType: "movie",
        name: "Train to Busan",
        releaseDate: "2016-07-20",
      },
    ]);
  });

  it("should collect nothing from a result that holds no titles", () => {
    const messages: UIMessage[] = [
      {
        id: "1",
        parts: [
          {
            arguments: "{}",
            id: "call-1",
            name: "find_people",
            output: [{ id: 1_260_481, name: "Greta Lee" }],
            state: "input-complete",
            type: "tool-call",
          },
          { content: "Greta Lee is an actor.", type: "text" },
        ],
        role: "assistant",
      },
    ];

    expect(collectTitles(messages)).toStrictEqual([]);
  });
});

describe(ChatTitles, () => {
  it("should show the year a title came out", async () => {
    await render(
      <ChatTitles
        titles={[
          {
            id: 949,
            mediaType: "movie",
            name: "Heat",
            releaseDate: "1995-12-15",
          },
        ]}
      />,
    );

    expect(screen.getByText("Movie · 1995")).toBeInTheDocument();
  });

  it("should link each title to its page", async () => {
    await render(
      <ChatTitles
        titles={[
          {
            id: 949,
            mediaType: "movie",
            name: "Heat",
            releaseDate: "1995-12-15",
          },
          {
            id: 1438,
            mediaType: "tv",
            name: "The Wire",
            releaseDate: "2002-06-02",
          },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: "Heat" })).toHaveAttribute(
      "href",
      "/movies/949",
    );
    expect(screen.getByRole("link", { name: "The Wire" })).toHaveAttribute(
      "href",
      "/tv-shows/1438",
    );
  });

  it("should name a movie that has no name in sentence case", async () => {
    await render(<ChatTitles titles={[{ id: 949, mediaType: "movie" }]} />);

    expect(
      screen.getByRole("link", { name: "Untitled movie" }),
    ).toBeInTheDocument();
  });
});
