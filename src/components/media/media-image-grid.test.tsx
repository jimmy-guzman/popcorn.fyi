import { render, screen } from "@/testing/utils";

import { MediaImageGrid } from "./media-image-grid";

describe(MediaImageGrid, () => {
  it("should number only the images it shows", async () => {
    await render(
      <MediaImageGrid
        alt="Backdrop"
        aspect="wide"
        images={[{}, { filePath: "/a.jpg" }, { filePath: "/b.jpg" }]}
      />,
    );

    expect(
      screen.getAllByRole("img").map((image) => image.getAttribute("alt")),
    ).toStrictEqual([
      "Backdrop 1, opens full size in a new tab",
      "Backdrop 2, opens full size in a new tab",
    ]);
  });
});
