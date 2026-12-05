import { render, screen } from "@/testing/utils";

import { TableGlobalFilter } from "./table-global-filter";

describe(TableGlobalFilter, () => {
  it("should show the input field and only display reset button when filtering", async () => {
    await render(
      <TableGlobalFilter
        globalFilter=""
        resetGlobalFilter={vi.fn<(defaultState?: boolean) => void>()}
        setGlobalFilter={vi.fn<(value: string) => void>()}
      />,
    );

    expect(
      screen.getByRole("textbox", { name: "Filter credits" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /reset/iu }),
    ).not.toBeInTheDocument();
  });

  it("should allow users to type in the search field and update the filter", async () => {
    const setGlobalFilter = vi.fn<(value: string) => void>();

    const { user } = await render(
      <TableGlobalFilter
        globalFilter=""
        resetGlobalFilter={vi.fn<(defaultState?: boolean) => void>()}
        setGlobalFilter={setGlobalFilter}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Filter credits" });

    await user.type(input, "test");

    expect(setGlobalFilter).toHaveBeenLastCalledWith("t");
  });

  it("should allow users to reset the search filter by clicking the reset button", async () => {
    const resetGlobalFilter = vi.fn<(defaultState?: boolean) => void>();

    const { user } = await render(
      <TableGlobalFilter
        globalFilter="test"
        resetGlobalFilter={resetGlobalFilter}
        setGlobalFilter={vi.fn<(value: string) => void>()}
      />,
    );

    const resetButton = screen.getByRole("button", { name: /reset/iu });

    await user.click(resetButton);

    expect(resetGlobalFilter).toHaveBeenCalledExactlyOnceWith();
  });
});
