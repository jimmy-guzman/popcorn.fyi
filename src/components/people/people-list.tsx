import { ListContent } from "../shared/list-content";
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
  <div className="flex flex-col gap-6">
    <h1 className="text-2xl font-semibold tracking-tight text-balance">
      {title}
    </h1>
    <ListContent>
      {people.map((person) => (
        <li key={person.id}>
          <PersonCard person={person} />
        </li>
      ))}
    </ListContent>
  </div>
);
