import { delay, http, HttpResponse } from "msw";
import { useState } from "react";

import { movieExternalOptions } from "@/data/movie/details.external";
import { server } from "@/testing/mocks/server";
import { render, screen, waitFor } from "@/testing/utils";

import { ExternalLinks } from "./external-links";

/** Mounts the links, and unmounts and remounts them under the same query client. */
const ToggleLinks = () => {
  const [shown, setShown] = useState(true);

  return (
    <>
      <button
        onClick={() => {
          setShown((value) => !value);
        }}
        type="button"
      >
        Toggle links
      </button>
      {shown && <ExternalLinks options={movieExternalOptions(550)} />}
    </>
  );
};

/** Shows the links under one key, then under a different key that `join("/")` flattens to the same string. */
const SwitchLinks = () => {
  const [queryKey, setQueryKey] = useState(["external/movie", 550]);

  return (
    <>
      <button
        onClick={() => {
          setQueryKey(["external", "movie/550"]);
        }}
        type="button"
      >
        Change the query key
      </button>
      <ExternalLinks options={{ ...movieExternalOptions(550), queryKey }} />
    </>
  );
};

describe(ExternalLinks, () => {
  it("should link to Wikipedia and IMDb", async () => {
    await render(<ExternalLinks options={movieExternalOptions(550)} />, {
      queryData: [
        [
          ["movie", "details", 550, "external"],
          {
            imdb_url: "https://www.imdb.com/title/tt0137523",
            wikidata_id: "Q190050",
          },
        ],
        [["wikipedia", "Q190050"], "https://en.wikipedia.org/wiki/Fight_Club"],
      ],
    });

    await expect(
      screen.findByRole("link", { name: /wikipedia/iu }),
    ).resolves.toHaveAttribute(
      "href",
      "https://en.wikipedia.org/wiki/Fight_Club",
    );
    expect(screen.getByRole("link", { name: /imdb/iu })).toHaveAttribute(
      "href",
      "https://www.imdb.com/title/tt0137523",
    );
  });

  it("should put the Wikipedia link after the IMDb link", async () => {
    await render(<ExternalLinks options={movieExternalOptions(550)} />, {
      queryData: [
        [
          ["movie", "details", 550, "external"],
          {
            imdb_url: "https://www.imdb.com/title/tt0137523",
            wikidata_id: "Q190050",
          },
        ],
        [["wikipedia", "Q190050"], "https://en.wikipedia.org/wiki/Fight_Club"],
      ],
    });

    await screen.findByRole("link", { name: /wikipedia/iu });

    expect(
      screen.getAllByRole("link").map((link) => link.textContent.trim()),
    ).toStrictEqual(["IMDb", "Wikipedia"]);
  });

  it("should not link to Wikipedia for an item without an English article", async () => {
    await render(<ExternalLinks options={movieExternalOptions(550)} />, {
      queryData: [
        [
          ["movie", "details", 550, "external"],
          {
            imdb_url: "https://www.imdb.com/title/tt0137523",
            wikidata_id: "Q190050",
          },
        ],
        [["wikipedia", "Q190050"], null],
      ],
    });

    await screen.findByRole("link", { name: /imdb/iu });

    expect(
      screen.queryByRole("link", { name: /wikipedia/iu }),
    ).not.toBeInTheDocument();
  });

  it("should not render links when the ids are missing", async () => {
    const { container } = await render(
      <ExternalLinks options={movieExternalOptions(550)} />,
      { queryData: [[["movie", "details", 550, "external"], {}]] },
    );

    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });

  it("should keep the IMDb link when the Wikipedia lookup fails", async () => {
    server.use(
      http.get(
        "*/_serverFn/*",
        () => new HttpResponse("Wikidata responded 500", { status: 500 }),
      ),
    );

    const { container } = await render(
      <ExternalLinks options={movieExternalOptions(550)} />,
      {
        queryData: [
          [
            ["movie", "details", 550, "external"],
            {
              imdb_url: "https://www.imdb.com/title/tt0137523",
              wikidata_id: "Q190050",
            },
          ],
        ],
      },
    );

    // The Wikipedia placeholder leaves once the lookup has failed, so the links are checked after it.
    await waitFor(() => {
      expect(container.querySelector('[data-slot="skeleton"]')).toBeNull();
    });
    expect(screen.getByRole("link", { name: /imdb/iu })).toHaveAttribute(
      "href",
      "https://www.imdb.com/title/tt0137523",
    );
    expect(
      screen.queryByRole("link", { name: /wikipedia/iu }),
    ).not.toBeInTheDocument();
  });

  it("should show the IMDb link while the Wikipedia lookup is pending", async () => {
    server.use(
      http.get("*/_serverFn/*", async () => {
        await delay("infinite");
      }),
    );

    await render(<ExternalLinks options={movieExternalOptions(550)} />, {
      queryData: [
        [
          ["movie", "details", 550, "external"],
          {
            imdb_url: "https://www.imdb.com/title/tt0137523",
            wikidata_id: "Q190050",
          },
        ],
      ],
    });

    await expect(
      screen.findByRole("link", { name: /imdb/iu }),
    ).resolves.toHaveAttribute("href", "https://www.imdb.com/title/tt0137523");
  });

  it("should look up Wikipedia again when the links show after a failed lookup", async () => {
    let wikidataResponds = false;

    server.use(
      http.get("*/_serverFn/*", () =>
        wikidataResponds
          ? HttpResponse.json({
              result: "https://en.wikipedia.org/wiki/Fight_Club",
            })
          : new HttpResponse("Wikidata responded 500", { status: 500 }),
      ),
    );

    const { container, user } = await render(<ToggleLinks />, {
      queryData: [
        [
          ["movie", "details", 550, "external"],
          {
            imdb_url: "https://www.imdb.com/title/tt0137523",
            wikidata_id: "Q190050",
          },
        ],
      ],
    });

    await screen.findByRole("link", { name: /imdb/iu });
    await waitFor(() => {
      expect(container.querySelector('[data-slot="skeleton"]')).toBeNull();
    });

    wikidataResponds = true;
    await user.click(screen.getByRole("button", { name: "Toggle links" }));
    await user.click(screen.getByRole("button", { name: "Toggle links" }));

    await expect(
      screen.findByRole("link", { name: /wikipedia/iu }),
    ).resolves.toHaveAttribute(
      "href",
      "https://en.wikipedia.org/wiki/Fight_Club",
    );
  });

  it("should look up the ids again when the query key changes after a failed lookup", async () => {
    let tmdbResponds = false;

    server.use(
      http.get("*/_serverFn/*", () =>
        tmdbResponds
          ? HttpResponse.json({
              result: {
                imdb_url: "https://www.imdb.com/title/tt0137523",
                wikidata_id: null,
              },
            })
          : new HttpResponse("TMDB responded 500", { status: 500 }),
      ),
    );

    const { container, user } = await render(<SwitchLinks />);

    await waitFor(() => {
      expect(container.querySelector('[data-slot="skeleton"]')).toBeNull();
    });
    expect(screen.queryByRole("link")).not.toBeInTheDocument();

    tmdbResponds = true;
    await user.click(
      screen.getByRole("button", { name: "Change the query key" }),
    );

    await expect(
      screen.findByRole("link", { name: /imdb/iu }),
    ).resolves.toHaveAttribute("href", "https://www.imdb.com/title/tt0137523");
  });

  it("should render nothing when the external ids lookup fails", async () => {
    server.use(
      http.get(
        "*/_serverFn/*",
        () => new HttpResponse("TMDB responded 500", { status: 500 }),
      ),
    );

    const { container } = await render(
      <ExternalLinks options={movieExternalOptions(550)} />,
    );

    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });

  it("should show placeholders while the links load", async () => {
    server.use(
      http.get("*/_serverFn/*", async () => {
        await delay("infinite");
      }),
    );

    const { container } = await render(
      <ExternalLinks options={movieExternalOptions(550)} />,
    );

    // The skeleton is decorative and has no role or label to query by.
    await waitFor(() => {
      expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        2,
      );
    });
  });
});
