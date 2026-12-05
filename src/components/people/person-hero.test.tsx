import { render, screen } from "@/testing/utils";

import { PersonHero } from "./person-hero";

const person = {
  backdrop_path: "/backdrop.jpg",
  id: 300,
  known_for_department: "Acting",
  media_type: "person",
  name: "Leonardo DiCaprio",
};

describe("<PersonHero />", () => {
  it("should render the person's name as a title", async () => {
    await render(<PersonHero person={person} />);

    const title = screen.getByRole("heading", {
      level: 1,
      name: "Leonardo DiCaprio",
    });

    expect(title).toBeInTheDocument();
  });

  it("should display the person's known department", async () => {
    await render(<PersonHero person={person} />);

    const department = screen.getByText("Known for Acting");

    expect(department).toBeInTheDocument();
  });

  it("should render the details button with correct link", async () => {
    await render(<PersonHero person={person} />);

    const link = screen.getByRole("link", { name: /details/iu });

    expect(link).toHaveAttribute("href", "/people/300");
  });

  it("should render with a backdrop image if provided", async () => {
    await render(<PersonHero person={person} />);

    expect(screen.getByRole("presentation")).toHaveAttribute(
      "src",
      "https://image.tmdb.org/t/p/w1280//backdrop.jpg",
    );
  });

  it("should render without a backdrop image if not provided", async () => {
    const { backdrop_path, ...rest } = person;

    await render(<PersonHero person={rest} />);

    expect(screen.queryByRole("presentation")).not.toBeInTheDocument();
  });
});
