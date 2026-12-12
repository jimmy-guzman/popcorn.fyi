import { http, HttpResponse } from "msw";

import { movieVideosOptions } from "@/data/movie/details.videos";
import { server } from "@/testing/mocks/server";
import { render, screen } from "@/testing/utils";

import { MediaTrailerDialog } from "./media-trailer-dialog";

describe(MediaTrailerDialog, () => {
  it("should render and open the dialog when mounted", async () => {
    server.use(
      http.get("*/_serverFn/*", () => HttpResponse.json({ result: {} })),
    );
    const handleClose = vi.fn<() => void>();

    await render(
      <MediaTrailerDialog
        handleClose={handleClose}
        options={movieVideosOptions(550)}
      />,
    );

    const dialog = screen.getByRole("dialog");

    expect(dialog).toBeInTheDocument();
  });

  it("should render trailer details and iframe when a trailer is provided", async () => {
    const handleClose = vi.fn<() => void>();

    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: {
            results: [
              {
                key: "testKey",
                name: "Test Trailer",
                site: "YouTube",
                type: "Trailer",
              },
            ],
          },
        }),
      ),
      http.get("https://www.youtube.com/embed/testKey", () =>
        HttpResponse.json({}),
      ),
    );

    await render(
      <MediaTrailerDialog
        handleClose={handleClose}
        options={movieVideosOptions(550)}
      />,
    );

    await expect(
      screen.findByText("Test Trailer"),
    ).resolves.toBeInTheDocument();

    const iframe = screen.getByTitle("Test Trailer");

    expect(iframe).toHaveAttribute(
      "src",
      "https://www.youtube.com/embed/testKey?rel=0&showinfo=0&autoplay=1&mute=1",
    );
  });

  it("should say there is no trailer when none is provided", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ result: { results: [] } }),
      ),
    );
    const handleClose = vi.fn<() => void>();

    await render(
      <MediaTrailerDialog
        handleClose={handleClose}
        options={movieVideosOptions(550)}
      />,
    );

    await expect(
      screen.findByText("No trailer yet"),
    ).resolves.toBeInTheDocument();
  });

  it("should show a failed trailer inside the dialog and load it on retry", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.text("Unavailable", { status: 503 }),
      ),
    );
    const handleClose = vi.fn<() => void>();

    const { user } = await render(
      <MediaTrailerDialog
        handleClose={handleClose}
        options={movieVideosOptions(550)}
      />,
    );

    const dialog = screen.getByRole("dialog");

    await expect(
      screen.findByText("The trailer didn't load"),
    ).resolves.toBeVisible();
    expect(dialog).toContainElement(
      screen.getByText("The trailer didn't load"),
    );

    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ result: { results: [] } }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "Try again" }));

    await expect(screen.findByText("No trailer yet")).resolves.toBeVisible();
  });

  it("should call handleClose when ESC key is pressed", async () => {
    server.use(
      http.get("*/_serverFn/*", () => HttpResponse.json({ result: {} })),
    );
    const handleClose = vi.fn<() => void>();

    const { user } = await render(
      <MediaTrailerDialog
        handleClose={handleClose}
        options={movieVideosOptions(550)}
      />,
    );

    await user.keyboard("{Escape}");

    expect(handleClose).toHaveBeenCalledExactlyOnceWith();
  });

  it("should call handleClose when clicking outside the modal", async () => {
    server.use(
      http.get("*/_serverFn/*", () => HttpResponse.json({ result: {} })),
    );
    const handleClose = vi.fn<() => void>();

    const { user } = await render(
      <MediaTrailerDialog
        handleClose={handleClose}
        options={movieVideosOptions(550)}
      />,
    );

    await user.click(screen.getByRole("button", { name: /close/iu }));

    expect(handleClose).toHaveBeenCalledExactlyOnceWith();
  });

  it("should close on Escape when it opens with a trailer playing", async () => {
    const handleClose = vi.fn<() => void>();

    server.use(
      http.get("https://www.youtube.com/embed/testKey", () =>
        HttpResponse.text(""),
      ),
    );

    // A hover preload puts the videos in the cache, so the iframe is there the moment the dialog opens.
    const { user } = await render(
      <MediaTrailerDialog
        handleClose={handleClose}
        options={movieVideosOptions(550)}
      />,
      {
        queryData: [
          [
            ["movie", "details", 550, "videos"],
            {
              results: [
                {
                  key: "testKey",
                  name: "Test Trailer",
                  site: "YouTube",
                  type: "Trailer",
                },
              ],
            },
          ],
        ],
      },
    );

    expect(screen.getByTitle("Test Trailer")).not.toHaveFocus();

    await user.keyboard("{Escape}");

    expect(handleClose).toHaveBeenCalledExactlyOnceWith();
  });
});
