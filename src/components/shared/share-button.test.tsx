import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Toaster } from "@/components/ui/toast";

import { ShareButton } from "./share-button";

describe(ShareButton, () => {
  const title = "Inception";
  const url = "/movies/123";

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("should call navigator.share when available", async () => {
    const shareMock = vi.fn<Navigator["share"]>();

    Object.defineProperty(navigator, "share", {
      value: shareMock,
      writable: true,
    });

    render(<ShareButton title={title} url={url} />);

    await userEvent.click(screen.getByRole("button", { name: /share/iu }));

    expect(shareMock).toHaveBeenCalledExactlyOnceWith({
      title,
      url,
    });
  });

  it("should fall back to clipboard when navigator.share is unavailable", async () => {
    vi.spyOn(navigator, "share").mockImplementation(undefined as never);

    const writeTextMock = vi
      .fn<Clipboard["writeText"]>()
      .mockResolvedValue(undefined);

    vi.stubGlobal("navigator", {
      clipboard: { writeText: writeTextMock },
    });

    render(
      <>
        <ShareButton title={title} url={url} />
        <Toaster />
      </>,
    );

    await userEvent.click(screen.getByRole("button", { name: /share/iu }));

    expect(writeTextMock).toHaveBeenCalledExactlyOnceWith(url);
    await expect(
      screen.findByText("Link copied to clipboard!"),
    ).resolves.toBeInTheDocument();
  });

  it("should render the button with an icon", () => {
    render(<ShareButton title={title} url={url} />);

    expect(screen.getByRole("button", { name: /share/iu })).toBeInTheDocument();
    expect(screen.getByText("Share")).toBeInTheDocument();
  });
});
