import { useRouter } from "@tanstack/react-router";
import { http, HttpResponse } from "msw";

import { DiscoverSchema } from "@/data/movie/discover.list";
import { DiscoverSchema as TvDiscoverSchema } from "@/data/tv/discover.list";
import { server } from "@/testing/mocks/server";
import { render, screen, waitFor } from "@/testing/utils";

import { SiteAsk } from "./site-ask";
import { SiteAskPanel } from "./site-ask-panel";
import { SiteAskProvider } from "./site-ask-provider";

const PageButton = ({ name, path }: { name: string; path: string }) => {
  const { history } = useRouter();

  return (
    <button
      onClick={() => {
        history.push(path);
      }}
      type="button"
    >
      {name}
    </button>
  );
};

describe(SiteAsk, () => {
  it("should open the conversation over the page on a narrow screen", async () => {
    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));

    expect(screen.getByRole("dialog", { name: "Ask" })).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
    ).toBeInTheDocument();
  });

  it("should put the visitor in the field when the conversation opens", async () => {
    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));

    await waitFor(() => {
      expect(
        screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      ).toHaveFocus();
    });
  });

  it("should close the conversation when the visitor asks it to", async () => {
    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(
      screen.queryByRole("dialog", { name: "Ask" }),
    ).not.toBeInTheDocument();
  });

  it("should offer to collapse the conversation once the visitor expands it", async () => {
    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(screen.getByRole("button", { name: "Expand" }));

    expect(
      screen.getByRole("button", { name: "Collapse" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Expand" }),
    ).not.toBeInTheDocument();
  });

  it("should send the filters of a discover page with a question asked from it", async () => {
    const sent = Promise.withResolvers<unknown>();

    server.use(
      http.post("*/api/chat", async ({ request }) => {
        sent.resolve(await request.json());

        return new HttpResponse(
          `data: ${JSON.stringify({ runId: "run-1", threadId: "ask", type: "RUN_STARTED" })}\n\ndata: ${JSON.stringify({ runId: "run-1", threadId: "ask", type: "RUN_FINISHED" })}\n\n`,
          { headers: { "content-type": "text/event-stream" } },
        );
      }),
    );

    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
      {
        initialEntries: [
          "/_layout/movies/discover/_layout?with_genres=35&with_original_language=fr&primary_release_date_gte=1990-01-01&sort_by=primary_release_date.desc&page=3",
        ],
        path: "/_layout/movies/discover/_layout",
        validateSearch: DiscoverSchema,
      },
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));

    await expect(
      screen.findByText("Discover movies"),
    ).resolves.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Which of these are rated best?" }),
    );

    await expect(sent.promise).resolves.toMatchObject({
      forwardedProps: {
        page: {
          genreId: 35,
          kind: "discover",
          language: "fr",
          mediaType: "movie",
          page: 3,
          releasedFrom: "1990-01-01",
          sortBy: "primary_release_date.desc",
          watchRegion: "US",
        },
      },
    });
  });

  it("should send the filters of a TV discover page with a question asked from it", async () => {
    const sent = Promise.withResolvers<unknown>();

    server.use(
      http.post("*/api/chat", async ({ request }) => {
        sent.resolve(await request.json());

        return new HttpResponse("Unavailable", { status: 500 });
      }),
    );

    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
      {
        initialEntries: [
          "/_layout/tv-shows/discover/_layout?with_companies=420&with_genres=18&with_original_language=ko&with_watch_providers=8&first_air_date_gte=2010-01-01&first_air_date_lte=2019-12-31&sort_by=vote_average.desc",
        ],
        path: "/_layout/tv-shows/discover/_layout",
        validateSearch: TvDiscoverSchema,
      },
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(
      screen.getByRole("button", { name: "Which of these are rated best?" }),
    );

    await expect(sent.promise).resolves.toMatchObject({
      forwardedProps: {
        page: {
          companyId: 420,
          genreId: 18,
          kind: "discover",
          language: "ko",
          mediaType: "tv",
          page: 1,
          releasedFrom: "2010-01-01",
          releasedTo: "2019-12-31",
          serviceId: 8,
          sortBy: "vote_average.desc",
          watchRegion: "US",
        },
      },
    });
  });

  it.each([
    { kind: "tv", path: "/_layout/tv-shows/$id" },
    { kind: "person", path: "/_layout/people/$id" },
    { kind: "collection", path: "/_layout/collections/$id" },
  ] as const)(
    "should send the page of a $kind with a question asked from it",
    async ({ kind, path }) => {
      const sent = Promise.withResolvers<unknown>();

      server.use(
        http.get("*/_serverFn/*", () =>
          HttpResponse.json({ result: { id: 230, name: "The Wire" } }),
        ),
        http.post("*/api/chat", async ({ request }) => {
          sent.resolve(await request.json());

          return new HttpResponse("Unavailable", { status: 500 });
        }),
      );

      const { user } = await render(
        <SiteAskProvider>
          <SiteAsk />
          <SiteAskPanel />
        </SiteAskProvider>,
        { initialEntries: [path.replace("$id", "230")], path },
      );

      await user.click(screen.getByRole("button", { name: "Ask" }));
      await user.type(
        screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
        "Tell me more{Enter}",
      );

      // The route turns the id into a number in the app. This one has no params parser.
      await expect(sent.promise).resolves.toMatchObject({
        forwardedProps: { page: { id: "230", kind } },
      });
    },
  );

  it.each([
    { search: "?with_genres=18", sortBy: "popularity.desc" },
    { search: "?sort_by=popularity.asc", sortBy: "popularity.asc" },
    { search: "?sort_by=name.asc", sortBy: "name.asc" },
  ])(
    "should send the $sortBy order of a TV discover page at $search",
    async ({ search, sortBy }) => {
      const sent = Promise.withResolvers<unknown>();

      server.use(
        http.post("*/api/chat", async ({ request }) => {
          sent.resolve(await request.json());

          return new HttpResponse("Unavailable", { status: 500 });
        }),
      );

      const { user } = await render(
        <SiteAskProvider>
          <SiteAsk />
          <SiteAskPanel />
        </SiteAskProvider>,
        {
          initialEntries: [`/_layout/tv-shows/discover/_layout${search}`],
          path: "/_layout/tv-shows/discover/_layout",
          validateSearch: TvDiscoverSchema,
        },
      );

      await user.click(screen.getByRole("button", { name: "Ask" }));
      await user.click(
        screen.getByRole("button", { name: "Which of these are rated best?" }),
      );

      await expect(sent.promise).resolves.toMatchObject({
        forwardedProps: { page: { kind: "discover", sortBy } },
      });
    },
  );

  it("should leave out a discover page whose address holds a filter its controls cannot set", async () => {
    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
      {
        initialEntries: ["/_layout/movies/discover/_layout?with_genres=35,18"],
        path: "/_layout/movies/discover/_layout",
        validateSearch: DiscoverSchema,
      },
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));

    expect(
      screen.getByRole("button", { name: "Shows like Severance" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Discover movies")).not.toBeInTheDocument();
  });

  it("should dock the conversation beside the page on a wide screen", async () => {
    window.happyDOM.setViewport({ height: 900, width: 1440 });
    onTestFinished(() => {
      window.happyDOM.setViewport({ height: 768, width: 1024 });
    });

    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
    );

    expect(screen.getByRole("complementary", { name: "Ask" })).toHaveAttribute(
      "inert",
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));

    expect(
      screen.getByRole("complementary", { name: "Ask" }),
    ).not.toHaveAttribute("inert");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
    ).toHaveFocus();
  });

  it("should return the visitor to the Ask control when the docked conversation closes", async () => {
    window.happyDOM.setViewport({ height: 900, width: 1440 });
    onTestFinished(() => {
      window.happyDOM.setViewport({ height: 768, width: 1024 });
    });

    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(screen.getByRole("complementary", { name: "Ask" })).toHaveAttribute(
      "inert",
    );
    expect(screen.getByRole("button", { name: "Ask" })).toHaveFocus();
  });

  it("should keep a question the visitor has typed when the window widens into the docked panel", async () => {
    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.type(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
      "Something with heists",
    );

    window.happyDOM.setViewport({ height: 900, width: 1440 });
    onTestFinished(() => {
      window.happyDOM.setViewport({ height: 768, width: 1024 });
    });

    await screen.findByRole("complementary", { name: "Ask" });
    await user.click(screen.getByRole("button", { name: "Ask" }));

    expect(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
    ).toHaveValue("Something with heists");
  });

  it("should open the docked conversation in its field when the visitor presses Ctrl+B", async () => {
    window.happyDOM.setViewport({ height: 900, width: 1440 });
    onTestFinished(() => {
      window.happyDOM.setViewport({ height: 768, width: 1024 });
    });

    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
    );

    await user.keyboard("{Control>}b{/Control}");

    expect(
      screen.getByRole("complementary", { name: "Ask" }),
    ).not.toHaveAttribute("inert");
    expect(
      screen.getByRole("textbox", { name: "Ask about movies and TV shows" }),
    ).toHaveFocus();
  });

  it("should close the docked conversation and return to the Ask control when the visitor presses Ctrl+B in it", async () => {
    window.happyDOM.setViewport({ height: 900, width: 1440 });
    onTestFinished(() => {
      window.happyDOM.setViewport({ height: 768, width: 1024 });
    });

    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.keyboard("{Control>}b{/Control}");

    expect(screen.getByRole("complementary", { name: "Ask" })).toHaveAttribute(
      "inert",
    );
    expect(screen.getByRole("button", { name: "Ask" })).toHaveFocus();
  });

  it("should leave the conversation closed on a narrow screen when the visitor presses Ctrl+B", async () => {
    const { user } = await render(
      <SiteAskProvider>
        <SiteAsk />
        <SiteAskPanel />
      </SiteAskProvider>,
    );

    await user.keyboard("{Control>}b{/Control}");

    window.happyDOM.setViewport({ height: 900, width: 1440 });
    onTestFinished(() => {
      window.happyDOM.setViewport({ height: 768, width: 1024 });
    });

    await expect(
      screen.findByRole("complementary", { name: "Ask" }),
    ).resolves.toHaveAttribute("inert");
  });

  it("should stay closed when the visitor comes back to the page it was opened on", async () => {
    const { user } = await render(
      <SiteAskProvider>
        <PageButton name="Heat" path="/_layout/movies/949/credits" />
        <PageButton name="Ronin" path="/_layout/movies/8195/credits" />
        <SiteAsk />
      </SiteAskProvider>,
      {
        initialEntries: ["/_layout/movies/949/credits"],
        path: "/_layout/movies/$id/credits",
      },
    );

    await user.click(screen.getByRole("button", { name: "Ask" }));
    // The open sheet hides the rest of the page from assistive technology.
    await user.click(
      screen.getByRole("button", { hidden: true, name: "Ronin" }),
    );
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    await user.click(screen.getByRole("button", { name: "Heat" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
