import { render, screen } from "@/testing/utils";

import { MediaWhereToWatch } from "./media-where-to-watch";

describe(MediaWhereToWatch, () => {
  it("should list a subscription service under Stream", async () => {
    await render(
      <MediaWhereToWatch
        offers={{
          flatrate: [
            {
              logo_path: "/netflix.jpg",
              provider_id: 8,
              provider_name: "Netflix",
            },
          ],
        }}
      />,
    );

    expect(screen.getByText("Stream")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Netflix" })).toBeInTheDocument();
  });

  it("should list a store once when it both rents and sells the title", async () => {
    const apple = {
      logo_path: "/apple.jpg",
      provider_id: 2,
      provider_name: "Apple TV",
    };

    const spectrum = {
      logo_path: "/spectrum.jpg",
      provider_id: 486,
      provider_name: "Spectrum",
    };

    await render(
      <MediaWhereToWatch offers={{ buy: [apple], rent: [apple, spectrum] }} />,
    );

    expect(screen.getByText("Rent or buy")).toBeInTheDocument();
    expect(screen.getByText("Rent")).toBeInTheDocument();
    expect(screen.queryByText("Buy")).not.toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: "Apple TV" })).toHaveLength(1);
    expect(screen.getByRole("img", { name: "Spectrum" })).toBeInTheDocument();
  });

  it("should show a service's name when it has no logo", async () => {
    await render(
      <MediaWhereToWatch
        offers={{ free: [{ provider_id: 538, provider_name: "Plex" }] }}
      />,
    );

    expect(screen.getByText("Plex")).toBeInTheDocument();
  });

  it("should label unnamed providers with and without a logo", async () => {
    await render(
      <MediaWhereToWatch
        offers={{
          free: [
            { provider_id: 1, provider_name: "  ", logo_path: "/logo.jpg" },
            { provider_id: 2, provider_name: "" },
          ],
        }}
      />,
    );
    expect(screen.getByRole("img", { name: "Unknown provider" })).toBeVisible();
    expect(screen.getByText("Unknown provider")).toBeVisible();
  });

  it("should name the region the offers are for", async () => {
    await render(<MediaWhereToWatch offers={{}} />);

    expect(screen.getByText("In United States")).toBeInTheDocument();
  });

  it("should say so when no service in the region has the title", async () => {
    await render(<MediaWhereToWatch offers={undefined} />);

    expect(
      screen.getByText(
        "No service in United States streams, rents, or sells this title right now.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "See all offers" }),
    ).not.toBeInTheDocument();
  });

  it("should link to the page that lists every offer", async () => {
    await render(
      <MediaWhereToWatch
        offers={{
          flatrate: [
            {
              logo_path: "/netflix.jpg",
              provider_id: 8,
              provider_name: "Netflix",
            },
          ],
          link: "https://www.themoviedb.org/movie/27205/watch?locale=US",
        }}
      />,
    );

    expect(
      screen.getByRole("link", { name: "See all offers" }),
    ).toHaveAttribute(
      "href",
      "https://www.themoviedb.org/movie/27205/watch?locale=US",
    );
  });

  it("should credit JustWatch for the data", async () => {
    await render(<MediaWhereToWatch offers={undefined} />);

    expect(
      screen.getByRole("link", { name: "Data from JustWatch" }),
    ).toHaveAttribute("href", "https://www.justwatch.com");
  });
});
