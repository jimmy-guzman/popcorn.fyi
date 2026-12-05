import { render, screen } from "@/testing/utils";

import { ThemeToggle } from "./theme-toggle";

describe(ThemeToggle, () => {
  afterEach(() => {
    document.documentElement.className = "";
    localStorage.clear();
  });

  it("should switch from dark to light and remember it", async () => {
    document.documentElement.className = "dark";
    const { user } = await render(<ThemeToggle />);

    await user.click(screen.getByRole("button", { name: "Toggle theme" }));

    expect(document.documentElement).not.toHaveClass("dark");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("should switch from light to dark and remember it", async () => {
    const { user } = await render(<ThemeToggle />);

    await user.click(screen.getByRole("button", { name: "Toggle theme" }));

    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
  });
});
