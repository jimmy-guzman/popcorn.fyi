import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";
import { render, screen, waitFor } from "@/testing/utils";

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

  it("should render nothing when the lookup fails", async () => {
    server.use(
      http.get(
        "*/_serverFn/*",
        () => new HttpResponse("Wikidata responded 500", { status: 500 }),
      ),
    );

    const { container } = await render(<PersonExternalLinks id={64} />);

    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });
});
