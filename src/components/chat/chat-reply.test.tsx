import { render, screen } from "@/testing/utils";

import { ChatReply, pickLinkedTitles } from "./chat-reply";

describe(pickLinkedTitles, () => {
  it("should return the titles a reply links in the order it links them", () => {
    const heat = { id: 949, mediaType: "movie" as const, name: "Heat" };
    const wire = { id: 1438, mediaType: "tv" as const, name: "The Wire" };
    const ronin = { id: 8195, mediaType: "movie" as const, name: "Ronin" };

    expect(
      pickLinkedTitles(
        "Try [The Wire](/tv-shows/1438), then [Heat](/movies/949).",
        [heat, ronin, wire],
      ),
    ).toStrictEqual([wire, heat]);
  });

  it("should tell a movie from a TV show with the same id", () => {
    const movie = { id: 1438, mediaType: "movie" as const, name: "Dragnet" };
    const show = { id: 1438, mediaType: "tv" as const, name: "The Wire" };

    expect(
      pickLinkedTitles("Watch [The Wire](/tv-shows/1438).", [movie, show]),
    ).toStrictEqual([show]);
  });
});

describe(ChatReply, () => {
  it("should link a title to its page under the words the reply chose", async () => {
    await render(
      <ChatReply
        text="The best match is [the 1934 version](/movies/19458)."
        titles={[
          { id: 19_458, mediaType: "movie", name: "The Count of Monte Cristo" },
        ]}
      />,
    );

    expect(
      screen.getByRole("link", { name: "the 1934 version" }),
    ).toHaveAttribute("href", "/movies/19458");
  });

  it("should show a link to a title no tool returned as plain words", async () => {
    await render(<ChatReply text="Watch [Heat](/movies/949)." titles={[]} />);

    expect(screen.getByText("Watch Heat.")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("should show a footnote without a link", async () => {
    await render(
      <ChatReply
        text={"Heat is great.[^1]\n\n[^1]: According to TMDB."}
        titles={[]}
      />,
    );

    expect(screen.getByText(/According to TMDB\./u)).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("should show a link that leaves the site as plain words", async () => {
    await render(
      <ChatReply text="Read [the review](https://example.com)." titles={[]} />,
    );

    expect(screen.getByText("Read the review.")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("should hide a link that is still arriving", async () => {
    await render(<ChatReply text="Watch [Heat](/mov" titles={[]} />);

    expect(screen.getByText("Watch")).toBeInTheDocument();
    expect(screen.queryByText(/Heat/u)).not.toBeInTheDocument();
  });

  it("should format the emphasis and lists a reply writes", async () => {
    await render(
      <ChatReply
        text={"**Two** picks:\n\n- Airplane!\n- Zoolander"}
        titles={[]}
      />,
    );

    expect(screen.getByText("Two")).toContainHTML("<strong>Two</strong>");
    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent),
    ).toStrictEqual(["Airplane!", "Zoolander"]);
  });

  it("should leave out an image a reply embeds", async () => {
    await render(
      <ChatReply
        text="A poster: ![Heat](https://example.com/heat.jpg)"
        titles={[]}
      />,
    );

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
