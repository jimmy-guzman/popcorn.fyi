import { http, HttpResponse } from "msw";

import { urls } from "@/config/urls";
import { server } from "@/testing/mocks/server";
import { render, screen, waitFor } from "@/testing/utils";

import { MovieExternalLinks } from "./external-links";

describe(MovieExternalLinks, () => {
  it("should render Wikipedia button when URL is available", async () => {
    await render(<MovieExternalLinks id={64} />, {
      queryData: [
        [
          ["movie", "details", 64, "external"],
          { wikipedia_url: "https://en.wikipedia.org/wiki/Test_Movie" },
        ],
      ],
    });

    const link = await screen.findByRole("link", { name: /wikipedia/iu });

    expect(link).toHaveAttribute(
      "href",
      "https://en.wikipedia.org/wiki/Test_Movie",
    );
  });

  it("should not render buttons when urls are missing", async () => {
    await render(<MovieExternalLinks id={64} />, {
      queryData: [[["movie", "details", 64, "external"], {}]],
    });

    expect(
      screen.queryByRole("link", { name: /wikipedia/iu }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /imdb/iu }),
    ).not.toBeInTheDocument();
  });

  it("should render imdb button when URL is available", async () => {
    await render(<MovieExternalLinks id={64} />, {
      queryData: [
        [
          ["movie", "details", 64, "external"],
          { imdb_url: `${urls.imdb}/title/tt16311594` },
        ],
      ],
    });

    const link = await screen.findByRole("link", { name: /imdb/iu });

    expect(link).toHaveAttribute("href", `${urls.imdb}/title/tt16311594`);
  });

  it("should render nothing when the lookup fails", async () => {
    server.use(
      http.get(
        "*/_serverFn/*",
        () => new HttpResponse("Wikidata responded 500", { status: 500 }),
      ),
    );

    const { container } = await render(<MovieExternalLinks id={64} />);

    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });
});
