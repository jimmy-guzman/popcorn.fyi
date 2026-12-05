import { render, screen } from "@/testing/utils";

import { MediaStatus } from "./media-status";

describe(MediaStatus, () => {
  it("should render empty DOM element when no status", async () => {
    const { container } = await render(<MediaStatus />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should render empty DOM element when released", async () => {
    const { container } = await render(<MediaStatus status="Released" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should render media status", async () => {
    await render(<MediaStatus status="Post Production" />);

    expect(screen.getByText("Post Production")).toBeInTheDocument();
  });
});
