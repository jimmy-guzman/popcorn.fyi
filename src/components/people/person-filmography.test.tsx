import { render, screen } from "@/testing/utils";

import { PersonFilmography } from "./person-filmography";

const inception = {
  date: "2010-07-15",
  departments: ["Directing", "Writing"],
  episodeCount: undefined,
  id: 27_205,
  mediaType: "movie",
  posterPath: "/inception.jpg",
  roles: ["Director", "Writer"],
  title: "Inception",
};

const batmanUnmasked = {
  date: "2008-07-08",
  departments: ["Acting"],
  episodeCount: undefined,
  id: 43_629,
  mediaType: "movie",
  posterPath: undefined,
  roles: ["Self"],
  title: "Batman Unmasked",
};

const westworld = {
  date: "2016-10-02",
  departments: ["Production"],
  episodeCount: 8,
  id: 63_247,
  mediaType: "tv",
  posterPath: "/westworld.jpg",
  roles: ["Executive Producer"],
  title: "Westworld",
};

describe(PersonFilmography, () => {
  it("should open on the department the person is known for", async () => {
    await render(
      <PersonFilmography
        id={525}
        knownFor="Directing"
        search={{}}
        titles={[inception, batmanUnmasked, westworld]}
      />,
    );

    expect(screen.getByRole("link", { name: /Inception/u })).toBeVisible();
    expect(
      screen.queryByRole("link", { name: /Batman Unmasked/u }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("1 title")).toBeInTheDocument();
  });

  it("should show a title once, with every role the person had on it", async () => {
    await render(
      <PersonFilmography
        id={525}
        knownFor="Directing"
        search={{}}
        titles={[inception]}
      />,
    );

    expect(screen.getByRole("link", { name: /Inception/u })).toHaveTextContent(
      "Director, Writer",
    );
  });

  it("should show every credit when All is chosen", async () => {
    await render(
      <PersonFilmography
        id={525}
        knownFor="Directing"
        search={{ department: "all" }}
        titles={[inception, batmanUnmasked, westworld]}
      />,
    );

    expect(screen.getByText("3 titles")).toBeInTheDocument();
  });

  it("should link each department to its own view, with its count", async () => {
    await render(
      <PersonFilmography
        id={525}
        knownFor="Directing"
        search={{}}
        titles={[inception, batmanUnmasked, westworld]}
      />,
    );

    expect(screen.getByRole("link", { name: "Writing 1" })).toHaveAttribute(
      "href",
      "/people/525/credits?department=Writing",
    );
  });

  it("should show only TV shows when that type is chosen", async () => {
    await render(
      <PersonFilmography
        id={525}
        knownFor="Directing"
        search={{ department: "all", type: "tv" }}
        titles={[inception, batmanUnmasked, westworld]}
      />,
    );

    expect(screen.getByRole("link", { name: /Westworld/u })).toHaveTextContent(
      "TV show · 8 episodes",
    );
    expect(
      screen.queryByRole("link", { name: /Inception/u }),
    ).not.toBeInTheDocument();
  });

  it("should let visitors clear a saved type when it excludes every credit", async () => {
    await render(
      <PersonFilmography
        id={525}
        knownFor="Directing"
        search={{ type: "tv" }}
        titles={[inception]}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Type" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Movies" })).toHaveAttribute(
      "href",
      "/people/525/credits?type=movie",
    );
  });

  it("should offer no type filter to a person with only movies", async () => {
    await render(
      <PersonFilmography
        id={525}
        knownFor="Directing"
        search={{}}
        titles={[inception, batmanUnmasked]}
      />,
    );

    expect(
      screen.queryByRole("navigation", { name: "Type" }),
    ).not.toBeInTheDocument();
  });

  it("should narrow the list to a role as the visitor types it", async () => {
    const { user } = await render(
      <PersonFilmography
        id={525}
        knownFor="Directing"
        search={{ department: "all" }}
        titles={[inception, batmanUnmasked, westworld]}
      />,
    );

    await user.type(
      screen.getByRole("searchbox", {
        name: "Filter credits by title or role",
      }),
      "producer",
    );

    expect(screen.getByRole("link", { name: /Westworld/u })).toBeVisible();
    expect(screen.getByText("1 title")).toBeInTheDocument();
  });

  it("should say so when no credit matches", async () => {
    const { user } = await render(
      <PersonFilmography
        id={525}
        knownFor="Directing"
        search={{ department: "all" }}
        titles={[inception]}
      />,
    );

    await user.type(
      screen.getByRole("searchbox", {
        name: "Filter credits by title or role",
      }),
      "zzz",
    );

    expect(screen.getByText("No credits match")).toBeInTheDocument();
  });
});
