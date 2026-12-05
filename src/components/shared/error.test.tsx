import { render, screen } from "@/testing/utils";

import { Error as ErrorComponent } from "./error";

describe("Error", () => {
  it("should say the page did not load and offer a retry", async () => {
    await render(
      <ErrorComponent
        error={new Error("Network request failed")}
        reset={vi.fn<() => void>()}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "This page didn't load" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Try again" }),
    ).toBeInTheDocument();
  });

  it("should show not found when TMDB cannot find the resource", async () => {
    await render(
      <ErrorComponent
        error={{
          status_code: 34,
          status_message: "The resource you requested could not be found.",
          success: false,
        }}
        reset={vi.fn<() => void>()}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeInTheDocument();
  });
});
