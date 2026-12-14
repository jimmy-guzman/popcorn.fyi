import { render, screen } from "@/testing/utils";

import { ListPageSkeleton } from "./list-page-skeleton";

describe(ListPageSkeleton, () => {
  it("should show the page title while the page loads", async () => {
    await render(<ListPageSkeleton title="Popular movies" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Popular movies" }),
    ).toBeInTheDocument();
  });

  it("should hide its placeholder tiles from assistive technology", async () => {
    await render(<ListPageSkeleton title="Popular movies" />);

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
