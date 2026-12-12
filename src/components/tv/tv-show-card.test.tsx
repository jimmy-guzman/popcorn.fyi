import { render, screen } from "@/testing/utils";

import { TVShowCard } from "./tv-show-card";

const tvShow = {
  adult: false,
  backdrop_path: "/zSPvARNCFpZxmWjgJCsBu5PUlR9.jpg",
  first_air_date: "2024-10-21",
  genre_ids: [35, 18, 10_751, 10_762, 10_759],
  id: 247_885,
  name: "Papás por Conveniencia",
  origin_country: ["MX", "US"],
  original_language: "en",
  original_name: "Papás por Conveniencia",
  overview:
    "Tino, a single father who faces great challenges in raising his two children, finds out one day that he is also the father of two rebellious teenagers, children of Aidé, a former high school classmate who has become an important businesswoman. For Tino, this news becomes an opportunity to take on the role of father of the children he never knew he had. Thus, he begins to work at Aidé's company, but everything gets complicated when Tino and his family move into Aidé's house to integrate into her new life. The house becomes a battlefield, both of their children have problems adapting, and love resurfaces between Tino and Aidé and a torrid romance begins. But building this new life for Aidé, Tino and their children will not be easy; they will have to face serious obstacles, always supported by the strength of their love and that of their children.",
  popularity: 3167.389,
  poster_path: "/y7yIu9PKx2WTphhYgbBq9C1RNzV.jpg",
  vote_average: 8,
  vote_count: 30,
};

describe(TVShowCard, () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("should render image when it exists", async () => {
    await render(<TVShowCard tvShow={tvShow} />);

    const image = screen.getByRole("img", { name: tvShow.name });

    expect(image).toBeInTheDocument();
  });

  it("should render image fallback when it doesn't exists", async () => {
    const { poster_path, ...rest } = tvShow;

    await render(<TVShowCard tvShow={rest} />);

    expect(
      screen.getByRole("img", { name: "Image unavailable" }),
    ).toBeInTheDocument();
  });

  it("should render average vote", async () => {
    await render(<TVShowCard tvShow={tvShow} />);

    const averageVote = screen.getByText("8.0");

    expect(averageVote).toBeInTheDocument();
  });

  it("should render year vote when it exists", async () => {
    await render(<TVShowCard tvShow={tvShow} />);

    const year = screen.getByText(/^2024 ·/u);

    expect(year).toBeInTheDocument();
  });

  it("should NOT render year when it doesn't exists", async () => {
    const { first_air_date, ...rest } = tvShow;

    await render(<TVShowCard tvShow={rest} />);

    const year = screen.queryByText("2024");

    expect(year).not.toBeInTheDocument();
  });

  it("should say first airs on the evening before the premiere", async () => {
    vi.stubEnv("TZ", "America/Los_Angeles");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-05T02:00:00Z"));

    const { user } = await render(
      <TVShowCard tvShow={{ ...tvShow, first_air_date: "2026-12-05" }} />,
    );

    await user.hover(screen.getByRole("link", { name: tvShow.name }));

    await expect(screen.findByText("First airs")).resolves.toBeInTheDocument();
  });

  it("should say first aired once the premiere has passed", async () => {
    const { user } = await render(<TVShowCard tvShow={tvShow} />);

    await user.hover(screen.getByRole("link", { name: tvShow.name }));

    await expect(screen.findByText("First aired")).resolves.toBeInTheDocument();
  });

  it("should fall back to the original name when the name is blank", async () => {
    await render(
      <TVShowCard tvShow={{ ...tvShow, name: " ", original_name: "Shōgun" }} />,
    );

    expect(screen.getByRole("link", { name: "Shōgun" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Shōgun" })).toBeInTheDocument();
  });

  it("should call the show untitled when TMDB sends no name", async () => {
    const { name, original_name, ...rest } = tvShow;

    await render(<TVShowCard tvShow={{ ...rest, name: "" }} />);

    expect(
      screen.getByRole("link", { name: "Untitled TV show" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Untitled TV show")).toBeInTheDocument();
  });

  it("should not repeat a padded original name in the preview", async () => {
    const { user } = await render(
      <TVShowCard
        tvShow={{ ...tvShow, name: " Shōgun ", original_name: " Shōgun " }}
      />,
    );

    await user.hover(screen.getByRole("link", { name: "Shōgun" }));
    await screen.findByText("First aired");

    expect(screen.getAllByText("Shōgun")).toHaveLength(2);
  });
});
