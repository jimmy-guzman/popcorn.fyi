import { render, screen } from "@/testing/utils";

import { TvShowHero } from "./tv-show-hero";

describe("TVShowHero", () => {
  it("should render the backdrop as decoration when it exists", async () => {
    const tvShow = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      name: "Venom: The Last Dance",
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
    };

    await render(<TvShowHero tvShow={tvShow} />);

    expect(screen.getByRole("presentation")).toHaveAttribute(
      "src",
      expect.stringContaining("/w1280/"),
    );
  });

  it("should NOT render image when it doesn't exists", async () => {
    const tvShow = {
      id: 1,
      name: "Venom: The Last Dance",
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
    };

    await render(<TvShowHero tvShow={tvShow} />);

    const image = screen.queryByRole("img", { name: tvShow.name });

    expect(image).not.toBeInTheDocument();
  });

  it("should render name", async () => {
    const tvShow = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      name: "Venom: The Last Dance",
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
    };

    await render(<TvShowHero tvShow={tvShow} />);

    const name = screen.getByRole("heading", {
      level: 1,
      name: tvShow.name,
    });

    expect(name).toBeInTheDocument();
  });

  it("should render overview", async () => {
    const tvShow = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      name: "Venom: The Last Dance",
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
    };

    await render(<TvShowHero tvShow={tvShow} />);

    const overview = screen.getByText(tvShow.overview);

    expect(overview).toBeInTheDocument();
  });

  it("should render trending badge", async () => {
    const tvShow = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      name: "Venom: The Last Dance",
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
    };

    await render(<TvShowHero isTrending tvShow={tvShow} />);

    const trendingBadge = screen.getByText("Trending");

    expect(trendingBadge).toBeInTheDocument();
  });

  it("should NOT render trending badge when NOT trending", async () => {
    const tvShow = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      name: "Venom: The Last Dance",
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
    };

    await render(<TvShowHero tvShow={tvShow} />);

    const trendingBadge = screen.queryByText("Trending");

    expect(trendingBadge).not.toBeInTheDocument();
  });

  it("should keep the name as the heading name when a logo is rendered", async () => {
    const tvShow = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      name: "Venom: The Last Dance",
    };

    await render(
      <TvShowHero logo={{ filePath: "/logo.png" }} tvShow={tvShow} />,
    );

    const title = screen.getByRole("heading", {
      level: 1,
      name: tvShow.name,
    });

    expect(title).toBeInTheDocument();
    expect(screen.getAllByText(tvShow.name)).toHaveLength(1);
  });

  it("should render genres", async () => {
    const tvShow = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      name: "Venom: The Last Dance",
    };

    await render(
      <TvShowHero genres={[{ id: 18, name: "Drama" }]} tvShow={tvShow} />,
    );

    const genre = screen.getByText("Drama");

    expect(genre).toBeInTheDocument();
  });
});
