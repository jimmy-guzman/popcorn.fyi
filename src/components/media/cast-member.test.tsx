import { render, screen } from "@/testing/utils";

import { CastMember } from "./cast-member";

describe(CastMember, () => {
  it("should link to the person's page", async () => {
    await render(
      <CastMember
        person={{ character: "Dom Cobb", id: 6193, name: "Leonardo DiCaprio" }}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Leonardo DiCaprio" }),
    ).toHaveAttribute("href", "/people/6193");
  });

  it("should show the character the person plays", async () => {
    await render(
      <CastMember
        person={{ character: "Dom Cobb", id: 6193, name: "Leonardo DiCaprio" }}
      />,
    );

    expect(screen.getByText("Dom Cobb")).toBeInTheDocument();
  });

  it("should call the person unknown when TMDB sends a blank name", async () => {
    await render(
      <CastMember person={{ character: "Dom Cobb", id: 6193, name: " " }} />,
    );

    expect(screen.getByRole("link", { name: "Unknown" })).toHaveAttribute(
      "href",
      "/people/6193",
    );
  });
});
