import { render, screen } from "@/testing/utils";

import { MovieHero } from "./movie-hero";

describe(MovieHero, () => {
  it("should render the backdrop as decoration when it exists", async () => {
    const movie = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
      title: "Venom: The Last Dance",
    };

    await render(<MovieHero movie={movie} />);

    expect(screen.getByRole("presentation")).toHaveAttribute(
      "src",
      expect.stringContaining("/w1280/"),
    );
  });

  it("should NOT render image when it doesn't exists", async () => {
    const movie = {
      id: 1,
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
      title: "Venom: The Last Dance",
    };

    await render(<MovieHero movie={movie} />);

    const image = screen.queryByRole("img", { name: movie.title });

    expect(image).not.toBeInTheDocument();
  });

  it("should render title", async () => {
    const movie = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
      title: "Venom: The Last Dance",
    };

    await render(<MovieHero movie={movie} />);

    const title = screen.getByRole("heading", {
      level: 1,
      name: movie.title,
    });

    expect(title).toBeInTheDocument();
  });

  it("should render overview", async () => {
    const movie = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
      title: "Venom: The Last Dance",
    };

    await render(<MovieHero movie={movie} />);

    const overview = screen.getByText(movie.overview);

    expect(overview).toBeInTheDocument();
  });

  it("should render trending badge", async () => {
    const movie = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
      title: "Venom: The Last Dance",
    };

    await render(<MovieHero isTrending movie={movie} />);

    const trendingBadge = screen.getByText("Trending");

    expect(trendingBadge).toBeInTheDocument();
  });

  it("should NOT render trending badge when NOT trending", async () => {
    const movie = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      overview:
        "Eddie and Venom are on the run. Hunted by both of their worlds and with the net closing in, the duo are forced into a devastating decision that will bring the curtains down on Venom and Eddie's last dance.",
      title: "Venom: The Last Dance",
    };

    await render(<MovieHero movie={movie} />);

    const trendingBadge = screen.queryByText("Trending");

    expect(trendingBadge).not.toBeInTheDocument();
  });

  it("should keep the title as the heading name when a logo is rendered", async () => {
    const movie = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      title: "Venom: The Last Dance",
    };

    await render(<MovieHero logo={{ filePath: "/logo.png" }} movie={movie} />);

    const title = screen.getByRole("heading", {
      level: 1,
      name: movie.title,
    });

    expect(title).toBeInTheDocument();
    expect(screen.getAllByText(movie.title)).toHaveLength(1);
  });

  it("should render genres", async () => {
    const movie = {
      backdrop_path: "/3V4kLQg0kSqPLctI5ziYWabAZYF.jpg",
      id: 1,
      title: "Venom: The Last Dance",
    };

    await render(
      <MovieHero
        genres={[{ id: 878, name: "Science Fiction" }]}
        movie={movie}
      />,
    );

    const genre = screen.getByText("Science Fiction");

    expect(genre).toBeInTheDocument();
  });
});
