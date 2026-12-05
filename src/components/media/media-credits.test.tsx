import { within } from "@testing-library/react";

import { site } from "@/config/site";
import { render, screen } from "@/testing/utils";

import { MediaCredits } from "./media-credits";

describe(MediaCredits, () => {
  it("should show cast when available", async () => {
    await render(<MediaCredits credits={{ cast: [{ id: 1 }] }} />);

    expect(screen.getByRole("list", { name: "Cast" })).toBeInTheDocument();
  });

  it("should NOT show cast when unavailable", async () => {
    await render(<MediaCredits credits={{}} />);

    expect(
      screen.getByText(site.pages.media.credits.cast.unavailable),
    ).toBeInTheDocument();
  });

  it("should NOT show cast when no cast", async () => {
    await render(<MediaCredits credits={{ cast: [] }} />);

    expect(
      screen.getByText(site.pages.media.credits.cast.unavailable),
    ).toBeInTheDocument();
  });

  it("should show crew when available", async () => {
    await render(<MediaCredits credits={{ crew: [{ id: 1 }] }} />);

    expect(screen.getByRole("list", { name: "Crew" })).toBeInTheDocument();
  });

  it("should NOT show crew when unavailable", async () => {
    await render(<MediaCredits credits={{}} />);

    expect(
      screen.getByText(site.pages.media.credits.crew.unavailable),
    ).toBeInTheDocument();
  });

  it("should NOT show cast when no crew", async () => {
    await render(<MediaCredits credits={{ crew: [] }} />);

    expect(
      screen.getByText(site.pages.media.credits.crew.unavailable),
    ).toBeInTheDocument();
  });

  it("should show the first 20 cast until asked for all", async () => {
    const cast = Array.from({ length: 25 }, (_, index) => ({
      id: index + 1,
      name: `Actor ${index + 1}`,
    }));

    const { user } = await render(<MediaCredits credits={{ cast }} />);
    const list = screen.getByRole("list", { name: "Cast" });

    expect(within(list).getAllByRole("listitem")).toHaveLength(20);

    await user.click(screen.getByRole("button", { name: "Show all 25 cast" }));

    expect(within(list).getAllByRole("listitem")).toHaveLength(25);

    await user.click(screen.getByRole("button", { name: "Show fewer cast" }));

    expect(within(list).getAllByRole("listitem")).toHaveLength(20);
  });

  it("should show the first 20 crew until asked for all", async () => {
    const crew = Array.from({ length: 21 }, (_, index) => ({
      id: index + 1,
      job: "Grip",
      name: `Grip ${index + 1}`,
    }));

    const { user } = await render(<MediaCredits credits={{ crew }} />);
    const list = screen.getByRole("list", { name: "Crew" });

    expect(within(list).getAllByRole("listitem")).toHaveLength(20);

    await user.click(screen.getByRole("button", { name: "Show all 21 crew" }));

    expect(within(list).getAllByRole("listitem")).toHaveLength(21);

    await user.click(screen.getByRole("button", { name: "Show fewer crew" }));

    expect(within(list).getAllByRole("listitem")).toHaveLength(20);
  });
});
