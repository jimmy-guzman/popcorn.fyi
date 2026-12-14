import { render, screen } from "@/testing/utils";

import { MediaShelfSkeleton } from "./media-shelf-skeleton";

describe(MediaShelfSkeleton, () => {
  it("should name the placeholder row by the shelf's title", async () => {
    await render(<MediaShelfSkeleton title="Top cast" />);

    expect(
      screen.getByRole("region", { name: "Top cast" }),
    ).toBeInTheDocument();
  });

  it("should hide its placeholder tiles from assistive technology", async () => {
    await render(<MediaShelfSkeleton title="Top cast" />);

    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
