import { render, screen } from "@/testing/utils";

import { ListPagination } from "./list-pagination";

describe(ListPagination, () => {
  it("should render the correct page numbers", async () => {
    await render(<ListPagination page={2} totalPages={5} />);

    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("should not link to a previous page on the first page", async () => {
    await render(<ListPagination page={1} totalPages={5} />);

    expect(screen.getByLabelText("Previous page")).not.toHaveAttribute("href");
  });

  it("should not link to a next page on the last page", async () => {
    await render(<ListPagination page={5} totalPages={5} />);

    expect(screen.getByLabelText("Next page")).not.toHaveAttribute("href");
  });

  it("should end at the last page TMDB serves", async () => {
    await render(<ListPagination page={500} totalPages={1000} />);

    expect(screen.queryByText("1000")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Next page")).not.toHaveAttribute("href");
  });

  it("should render ellipsis when pagination is large", async () => {
    await render(<ListPagination page={10} totalPages={50} />);

    expect(screen.getAllByText("More pages").length).toBeGreaterThan(0);
  });
});
