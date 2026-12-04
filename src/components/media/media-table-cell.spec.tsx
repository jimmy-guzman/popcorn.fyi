import type { CellContext } from "@tanstack/react-table";

import type { features } from "@/components/table/table-features";

import { render, screen } from "@/testing/utils";

import { MediaTableCell } from "./media-table-cell";

describe("MediaTableCell", () => {
  it("should render TV Show when getValue returns 'tv'", async () => {
    const props = {
      getValue: () => {
        return "tv";
      },
    } as CellContext<
      typeof features,
      { id: number; media_type?: string },
      string | undefined
    >;

    await render(<MediaTableCell {...props} />);

    expect(screen.getByText("TV Show")).toBeInTheDocument();
  });

  it("should render Movie when getValue does not return 'tv'", async () => {
    const props = {
      getValue: () => {
        return "movie";
      },
    } as CellContext<
      typeof features,
      { id: number; media_type?: string },
      string | undefined
    >;

    await render(<MediaTableCell {...props} />);

    expect(screen.getByText("Movie")).toBeInTheDocument();
  });
});
