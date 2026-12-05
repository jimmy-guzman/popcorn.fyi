import { render, screen } from "@/testing/utils";

import { MediaRating } from "./media-rating";

describe(MediaRating, () => {
  it("should render no votes yet when there is no average", async () => {
    await render(<MediaRating />);

    expect(screen.getByText("No votes yet")).toBeInTheDocument();
  });

  it("should render no votes yet when nobody has voted", async () => {
    await render(<MediaRating average={0} count={0} />);

    expect(screen.getByText("No votes yet")).toBeInTheDocument();
  });

  it("should render the rating out of ten", async () => {
    await render(<MediaRating average={9.8877} count={120} />);

    expect(screen.getByText(/9\.9/u)).toHaveTextContent("Rated 9.9/10");
  });
});
