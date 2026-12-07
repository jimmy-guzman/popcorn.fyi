import { useState } from "react";

import { render, screen } from "@/testing/utils";

import { PersonDetails } from "./person-details";

const person = {
  biography: "An American actor, film producer, and environmentalist.",
  birthday: "1974-11-11",
  id: 300,
  known_for_department: "Acting",
  name: "Leonardo DiCaprio",
  place_of_birth: "Los Angeles, California, USA",
  popularity: 95.6,
  profile_path: "/profile.jpg",
};

const ChangePerson = () => {
  const [id, setId] = useState(300);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setId(301);
        }}
      >
        Next person
      </button>
      <PersonDetails
        person={{
          id,
          name: id === 300 ? "First person" : "Second person",
          biography: "Biography paragraph. ".repeat(30),
        }}
      />
    </>
  );
};

describe("<PersonDetails />", () => {
  it("should collapse the biography when the person changes", async () => {
    const { user } = await render(<ChangePerson />, {
      queryData: [
        [["person", "details", 300, "external"], {}],
        [["person", "details", 301, "external"], {}],
      ],
    });

    await user.click(
      screen.getByRole("button", { name: "Read full biography" }),
    );
    await user.click(screen.getByRole("button", { name: "Next person" }));
    expect(
      screen.getByRole("button", { name: "Read full biography" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("should render the person's name as a heading", async () => {
    await render(<PersonDetails person={person} />, {
      queryData: [[["person", "details", 300, "external"], {}]],
    });

    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Leonardo DiCaprio",
    });

    expect(heading).toBeInTheDocument();
  });

  it("should render the person's biography", async () => {
    await render(<PersonDetails person={person} />, {
      queryData: [[["person", "details", 300, "external"], {}]],
    });

    const biography = screen.getByText(
      /an american actor, film producer, and environmentalist/iu,
    );

    expect(biography).toBeInTheDocument();
  });

  it("should render each line of the biography as its own paragraph", async () => {
    await render(
      <PersonDetails
        person={{
          ...person,
          biography: "First paragraph.\n\nSecond paragraph.",
        }}
      />,
      { queryData: [[["person", "details", 300, "external"], {}]] },
    );

    const first = screen.getByText("First paragraph.");
    const second = screen.getByText("Second paragraph.");

    expect(first.tagName).toBe("P");
    expect(second.tagName).toBe("P");
  });

  it("should render markup in the biography as text", async () => {
    await render(
      <PersonDetails person={{ ...person, biography: "<b>bold</b> claim" }} />,
      { queryData: [[["person", "details", 300, "external"], {}]] },
    );

    const biography = screen.getByText("<b>bold</b> claim");

    expect(biography).toBeInTheDocument();
  });

  it("should display the person's birthdate and place of birth", async () => {
    await render(<PersonDetails person={person} />, {
      queryData: [[["person", "details", 300, "external"], {}]],
    });

    const birthInfo = screen.getByText(
      "Nov 11, 1974 · Los Angeles, California, USA",
    );

    expect(birthInfo).toBeInTheDocument();
  });

  it("should render 'No birthday available.' when birthdate is missing", async () => {
    const { birthday, ...rest } = person;

    await render(<PersonDetails person={rest} />, {
      queryData: [[["person", "details", 300, "external"], {}]],
    });

    const missingBirthday = screen.getByText("No birthday available.");

    expect(missingBirthday).toBeInTheDocument();
  });

  it("should render 'No biography available.' when biography is missing", async () => {
    const { biography, ...rest } = person;

    await render(<PersonDetails person={rest} />, {
      queryData: [[["person", "details", 300, "external"], {}]],
    });

    const missingBiography = screen.getByText("No biography available.");

    expect(missingBiography).toBeInTheDocument();
  });
});
