import { render, screen } from "@/testing/utils";

import { MediaDetailSummary } from "./media-detail-summary";

describe(MediaDetailSummary, () => {
  it("should head the page with the title it belongs to", async () => {
    await render(
      <MediaDetailSummary facts="2010 · 148 minutes" title="Inception">
        <p>Cast</p>
      </MediaDetailSummary>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Inception" }),
    ).toBeInTheDocument();
    expect(screen.getByText("2010 · 148 minutes")).toBeInTheDocument();
    expect(screen.getByText("Cast")).toBeInTheDocument();
  });

  it("should show the poster when the title has one", async () => {
    await render(
      <MediaDetailSummary
        poster={{ alt: "Inception", path: "/inception.jpg" }}
        title="Inception"
      >
        <p>Cast</p>
      </MediaDetailSummary>,
    );

    expect(screen.getByRole("img", { name: "Inception" })).toHaveAttribute(
      "src",
      expect.stringContaining("/inception.jpg"),
    );
  });
});
