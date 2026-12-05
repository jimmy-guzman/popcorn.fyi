import { ListContent } from "../shared/list-content";
import { Prose } from "../shared/prose";
import { PersonCard } from "./person-card";

export const PeopleList = ({
  people,
  title,
}: {
  people: {
    id: number;
    known_for_department?: string;
    name?: string;
    profile_path?: string;
  }[];
  title: string;
}) => (
  <div className="grid grid-cols-1 gap-8">
    <Prose>
      <h1>{title}</h1>
    </Prose>
    <ListContent>
      {people.map((person) => (
        <li key={person.id}>
          <PersonCard person={person} />
        </li>
      ))}
    </ListContent>
  </div>
);
