import { render, screen } from "@/testing/utils";

import { PersonBiography } from "./person-biography";

describe(PersonBiography, () => {
  it("should show a short biography in full, with nothing to expand", async () => {
    await render(<PersonBiography biography="Born in London in 1970." />);

    expect(screen.getByText("Born in London in 1970.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("should show only the opening of a long biography", async () => {
    const biography = `${"He was born in London. ".repeat(30)}\nHe now lives in Los Angeles.`;

    await render(<PersonBiography biography={biography} />);

    expect(
      screen.queryByText("He now lives in Los Angeles."),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Read full biography" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("should show the rest when asked, and fold it away again", async () => {
    const biography = `${"He was born in London. ".repeat(30)}\nHe now lives in Los Angeles.`;

    const { user } = await render(<PersonBiography biography={biography} />);

    await user.click(
      screen.getByRole("button", { name: "Read full biography" }),
    );

    expect(
      screen.getByText("He now lives in Los Angeles."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show less" }));

    expect(
      screen.queryByText("He now lives in Los Angeles."),
    ).not.toBeInTheDocument();
  });
});
