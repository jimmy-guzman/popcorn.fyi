import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Toaster } from "@/components/ui/toast";

import { ShareButton } from "./share-button";

describe(ShareButton, () => {
  const title = "Inception";
  const url = "/movies/123";

  afterEach(() => {
    Object.defineProperties(navigator, {
      canShare: { configurable: true, value: undefined },
      share: { configurable: true, value: undefined },
    });
  });

  it("should call navigator.share when sharing is supported", async () => {
    const share = vi.fn<Navigator["share"]>();

    Object.defineProperties(navigator, {
      canShare: { configurable: true, value: () => true },
      share: { configurable: true, value: share },
    });

    render(<ShareButton title={title} url={url} />);

    await userEvent.click(screen.getByRole("button", { name: /share/iu }));

    expect(share).toHaveBeenCalledExactlyOnceWith({ title, url });
  });

  it("should copy the link when sharing is unsupported", async () => {
    render(
      <>
        <ShareButton title={title} url={url} />
        <Toaster />
      </>,
    );

    await userEvent.click(screen.getByRole("button", { name: /share/iu }));

    await expect(navigator.clipboard.readText()).resolves.toBe(
      new URL(url, window.location.origin).href,
    );
    await expect(screen.findByText("Link copied")).resolves.toBeInTheDocument();
  });

  it("should stay quiet when the share sheet is dismissed", async () => {
    Object.defineProperties(navigator, {
      canShare: { configurable: true, value: () => true },
      share: {
        configurable: true,
        value: async () => {
          await Promise.reject(new DOMException("", "AbortError"));
        },
      },
    });

    render(
      <>
        <ShareButton title={title} url={url} />
        <Toaster />
      </>,
    );

    await userEvent.click(screen.getByRole("button", { name: /share/iu }));

    expect(
      screen.queryByText("Couldn't share this page"),
    ).not.toBeInTheDocument();
  });

  it("should tell the user when sharing fails", async () => {
    Object.defineProperties(navigator, {
      canShare: { configurable: true, value: () => true },
      share: {
        configurable: true,
        value: async () => {
          await Promise.reject(new DOMException("", "NotAllowedError"));
        },
      },
    });

    render(
      <>
        <ShareButton title={title} url={url} />
        <Toaster />
      </>,
    );

    await userEvent.click(screen.getByRole("button", { name: /share/iu }));

    await expect(
      screen.findByText("Couldn't share this page"),
    ).resolves.toBeInTheDocument();
  });

  it("should render the button with an icon", () => {
    render(<ShareButton title={title} url={url} />);

    expect(screen.getByRole("button", { name: /share/iu })).toBeInTheDocument();
    expect(screen.getByText("Share")).toBeInTheDocument();
  });
});
