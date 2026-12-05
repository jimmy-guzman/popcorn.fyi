import { render, screen } from "@/testing/utils";

import { MediaTableCell } from "./media-table-cell";

describe(MediaTableCell, () => {
  it("should render TV Show when getValue returns 'tv'", async () => {
    await render(<MediaTableCell getValue={() => "tv"} />);

    expect(screen.getByText("TV Show")).toBeInTheDocument();
  });

  it("should render Movie when getValue does not return 'tv'", async () => {
    await render(<MediaTableCell getValue={() => "movie"} />);

    expect(screen.getByText("Movie")).toBeInTheDocument();
  });
});
