import { render, screen } from "@/testing/utils";

import { CastCreditsTable } from "./cast-credits-table";

describe(CastCreditsTable, () => {
  it("should show the first 50 credits until asked for all", async () => {
    const credits = Array.from({ length: 60 }, (_, index) => ({
      id: index + 1,
      media_type: "movie",
      title: `Movie ${index + 1}`,
    }));

    const { user } = await render(<CastCreditsTable credits={credits} />);

    expect(screen.queryByText("Movie 51")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show all 60 rows" }));

    expect(screen.getByText("Movie 60")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show fewer rows" }));

    expect(screen.queryByText("Movie 51")).not.toBeInTheDocument();
  });
});
