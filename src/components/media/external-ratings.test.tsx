import { queryOptions } from "@tanstack/react-query";
import { delay, http, HttpResponse } from "msw";
import { useState } from "react";

import type { Rating } from "@/data/ratings";
import { movieRatingsOptions } from "@/data/ratings";
import { server } from "@/testing/mocks/server";
import { render, screen, waitFor } from "@/testing/utils";

import { ExternalRatings } from "./external-ratings";

/** Mounts the ratings, and unmounts and remounts them under the same query client. */
const ToggleRatings = () => {
  const [shown, setShown] = useState(true);

  return (
    <>
      <button
        onClick={() => {
          setShown((value) => !value);
        }}
        type="button"
      >
        Toggle ratings
      </button>
      {shown && <ExternalRatings options={movieRatingsOptions(550)} />}
    </>
  );
};

/** Shows a title's ratings under a key with an object part. The first title's lookup fails and the next title's succeeds. */
const SwitchRatings = () => {
  const [id, setId] = useState(550);

  return (
    <>
      <button
        onClick={() => {
          setId(551);
        }}
        type="button"
      >
        Show the next title
      </button>
      <ExternalRatings
        options={queryOptions({
          queryFn: async () =>
            id === 550
              ? await Promise.reject(new Error("MDBList responded 500"))
              : await Promise.resolve([
                  { source: "imdb", value: 7.4 },
                ] satisfies Rating[]),
          queryKey: ["ratings", { id }],
          retry: false,
        })}
      />
    </>
  );
};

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

  it("should look up the scores again when they show after a failed lookup", async () => {
    let mdblistResponds = false;

    server.use(
      http.get("*/_serverFn/*", () =>
        mdblistResponds
          ? HttpResponse.json({ result: [{ source: "imdb", value: 8.8 }] })
          : new HttpResponse("MDBList responded 500", { status: 500 }),
      ),
    );

    const { container, user } = await render(<ToggleRatings />);

    await waitFor(() => {
      expect(container.querySelector('[data-slot="skeleton"]')).toBeNull();
    });
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();

    mdblistResponds = true;
    await user.click(screen.getByRole("button", { name: "Toggle ratings" }));
    await user.click(screen.getByRole("button", { name: "Toggle ratings" }));

    await expect(screen.findByRole("listitem")).resolves.toHaveTextContent(
      "IMDb rating 8.8",
    );
  });

  it("should show the next title's scores after a failed lookup", async () => {
    const { container, user } = await render(<SwitchRatings />);

    await waitFor(() => {
      expect(container.querySelector('[data-slot="skeleton"]')).toBeNull();
    });
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Show the next title" }),
    );

    await expect(screen.findByRole("listitem")).resolves.toHaveTextContent(
      "IMDb rating 7.4",
    );
  });

  it("should show a placeholder while the scores load", async () => {
    server.use(
      http.get("*/_serverFn/*", async () => {
        await delay("infinite");
      }),
    );

    const { container } = await render(
      <ExternalRatings options={movieRatingsOptions(550)} />,
    );

    // The skeleton is decorative and has no role or label to query by.
    await waitFor(() => {
      expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        1,
      );
    });
  });
});
