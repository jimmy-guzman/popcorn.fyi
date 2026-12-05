import { http, HttpResponse } from "msw";

import { movieRatingsOptions } from "@/data/ratings";
import { server } from "@/testing/mocks/server";
import { render, screen, waitFor } from "@/testing/utils";

import { ExternalRatings } from "./external-ratings";

describe(ExternalRatings, () => {
  it("should render each score with its source name", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: [
            { source: "imdb", value: 8.8 },
            { source: "tomatoes", value: 81 },
            { source: "popcorn", value: 96 },
            { source: "metacritic", value: 67 },
          ],
        }),
      ),
    );

    await render(<ExternalRatings options={movieRatingsOptions(550)} />);

    const items = await screen.findAllByRole("listitem");

    expect(items.map((item) => item.textContent)).toStrictEqual([
      "IMDb rating 8.8",
      "Rotten Tomatoes critics score 81%",
      "Rotten Tomatoes audience score 96%",
      "Metascore 67",
    ]);
  });

  it("should render nothing when the title has no scores", async () => {
    server.use(
      http.get("*/_serverFn/*", () => HttpResponse.json({ result: [] })),
    );

    const { container } = await render(
      <ExternalRatings options={movieRatingsOptions(550)} />,
    );

    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });

  it("should render nothing when the lookup fails", async () => {
    server.use(
      http.get(
        "*/_serverFn/*",
        () => new HttpResponse("MDBList responded 429", { status: 500 }),
      ),
    );

    const { container } = await render(
      <ExternalRatings options={movieRatingsOptions(550)} />,
    );

    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });
});
