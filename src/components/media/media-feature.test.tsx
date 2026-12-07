import { render, screen } from "@/testing/utils";

import { MediaFeature } from "./media-feature";

describe(MediaFeature, () => {
  it("should head the page with the title and say why it is featured", async () => {
    await render(
      <MediaFeature
        action={<a href="/movies/27205">View details</a>}
        eyebrow="Trending today · Movie"
        overview="A thief who steals secrets from dreams."
        title="Inception"
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Inception" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Trending today · Movie")).toBeInTheDocument();
    expect(
      screen.getByText("A thief who steals secrets from dreams."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View details" })).toHaveAttribute(
      "href",
      "/movies/27205",
    );
  });

  it("should draw the title's lettering over the artwork when it has one", async () => {
    await render(
      <MediaFeature
        action={<a href="/movies/27205">View details</a>}
        backdropPath="/backdrop.jpg"
        eyebrow="Trending today · Movie"
        logoPath="/logo.png"
        title="Inception"
      />,
    );

    const sources = screen
      .getAllByRole("presentation")
      .map((image) => image.getAttribute("src"));

    expect(sources).toStrictEqual([
      expect.stringContaining("/backdrop.jpg"),
      expect.stringContaining("/logo.png"),
    ]);
  });
});
