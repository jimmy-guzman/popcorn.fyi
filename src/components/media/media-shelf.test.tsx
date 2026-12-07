import { render, screen } from "@/testing/utils";

import { MediaShelf } from "./media-shelf";

describe(MediaShelf, () => {
  it("should name its row of tiles by the title", async () => {
    await render(
      <MediaShelf title="Trending movies">
        <li>Inception</li>
        <li>Dune</li>
      </MediaShelf>,
    );

    expect(
      screen.getByRole("region", { name: "Trending movies" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("should show the link to the full list", async () => {
    await render(
      <MediaShelf
        action={<a href="/trending/movies">View all</a>}
        title="Trending movies"
      >
        <li>Inception</li>
      </MediaShelf>,
    );

    expect(screen.getByRole("link", { name: "View all" })).toHaveAttribute(
      "href",
      "/trending/movies",
    );
  });
});
