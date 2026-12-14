import { delay, http, HttpResponse } from "msw";

import { movieCreditsOptions } from "@/data/movie/details.credits";
import { server } from "@/testing/mocks/server";
import { render, screen } from "@/testing/utils";

import { ShelfQuery } from "./shelf-query";

describe(ShelfQuery, () => {
  it("should show its fallback while the query loads", async () => {
    server.use(
      http.get("*/_serverFn/*", async () => {
        await delay("infinite");
      }),
    );

    await render(
      <ShelfQuery
        fallback={<p>Loading the cast</p>}
        options={movieCreditsOptions(550)}
      >
        {() => <p>Top cast</p>}
      </ShelfQuery>,
    );

    await expect(screen.findByText("Loading the cast")).resolves.toBeVisible();
    expect(screen.queryByText("Top cast")).not.toBeInTheDocument();
  });

  it("should show nothing when the query fails", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({ message: "Server error" }, { status: 500 }),
      ),
    );

    const { container } = await render(
      <ShelfQuery
        fallback={<p>Loading the cast</p>}
        options={movieCreditsOptions(550)}
      >
        {() => <p>Top cast</p>}
      </ShelfQuery>,
    );

    await expect.poll(() => container).toBeEmptyDOMElement();
  });
});
