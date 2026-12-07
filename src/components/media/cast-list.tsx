import { CastMember } from "./cast-member";

interface CastListProps {
  cast: {
    character?: string;
    id: number;
    name?: string;
    profile_path?: string;
  }[];
}

export const CastList = ({ cast }: CastListProps) => (
  <ul
    aria-labelledby="cast"
    id="cast-list"
    className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8"
  >
    {cast.map((person) => (
      <li key={person.id}>
        <CastMember person={person} />
      </li>
    ))}
  </ul>
);
