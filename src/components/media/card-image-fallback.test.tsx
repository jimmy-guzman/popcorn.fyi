import { screen } from "@testing-library/react";

import { render } from "@/testing/utils";

import { CardImageFallback } from "./card-image-fallback";

describe(CardImageFallback, () => {
  it("should render an accessible fallback image container", async () => {
    await render(<CardImageFallback />);

    const fallback = screen.getByRole("img", {
      name: /image unavailable/iu,
    });

    expect(fallback).toBeInTheDocument();
    expect(fallback).toHaveClass("aspect-2/3");
  });

  it("should let the caller override the aspect ratio", async () => {
    await render(<CardImageFallback className="aspect-video" />);

    const fallback = screen.getByRole("img", {
      name: /image unavailable/iu,
    });

    expect(fallback).toHaveClass("aspect-video");
    expect(fallback).not.toHaveClass("aspect-2/3");
  });
});
