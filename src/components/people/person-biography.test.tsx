import { render, screen } from "@/testing/utils";

import { PersonBiography } from "./person-biography";

// Whether the six-line clamp cuts the text takes layout, which happy-dom lacks, so e2e covers the button and its toggle.
describe(PersonBiography, () => {
  it("should show a short biography in full, with nothing to expand", async () => {
    await render(<PersonBiography biography="Born in London in 1970." />);

    expect(screen.getByText("Born in London in 1970.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("should keep a long biography's paragraphs while it is folded", async () => {
    const biography = `${"He was born in London. ".repeat(30)}\nHe now lives in Los Angeles.`;

    await render(<PersonBiography biography={biography} />);

    expect(screen.getByText("He now lives in Los Angeles.")).toBeInstanceOf(
      HTMLParagraphElement,
    );
  });
});
