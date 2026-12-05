import { render, screen } from "@/testing/utils";

import { PersonExternalLinks } from "./external-links";

describe(PersonExternalLinks, () => {
  it("should render Wikipedia button when URL is available", async () => {
    await render(<PersonExternalLinks id={64} />, {
      queryData: [
        [
          ["person", "details", 64, "external"],
          { wikipedia_url: "https://en.wikipedia.org/wiki/Test_Person" },
        ],
      ],
    });

    const link = await screen.findByRole("link", { name: /wikipedia/iu });

    expect(link).toHaveAttribute(
      "href",
      "https://en.wikipedia.org/wiki/Test_Person",
    );
  });

  it("should not render button when Wikipedia URL is missing", async () => {
    await render(<PersonExternalLinks id={64} />, {
      queryData: [[["person", "details", 64, "external"], {}]],
    });

    expect(
      screen.queryByRole("link", { name: /wikipedia/iu }),
    ).not.toBeInTheDocument();
  });

  it("should render IMDb button when URL is available", async () => {
    await render(<PersonExternalLinks id={64} />, {
      queryData: [
        [
          ["person", "details", 64, "external"],
          { imdb_url: "https://www.imdb.com/name/nm0000001" },
        ],
      ],
    });

    const link = await screen.findByRole("link", { name: /imdb/iu });

    expect(link).toHaveAttribute("href", "https://www.imdb.com/name/nm0000001");
  });
});
