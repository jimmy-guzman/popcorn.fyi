import { Link } from "@tanstack/react-router";
import { isTruthy } from "remeda";

import { PosterFrame } from "./poster-frame";

interface CastMemberProps {
  person: {
    character?: string;
    id: number;
    name?: string;
    profile_path?: string;
  };
}

export const CastMember = ({ person }: CastMemberProps) => {
  const name = [person.name?.trim()].find(isTruthy) ?? "Unknown";

  return (
    <Link
      aria-label={name}
      className="group flex flex-col gap-2 outline-none"
      params={{ id: person.id }}
      to="/people/$id"
    >
      <PosterFrame alt={name} path={person.profile_path} />
      <div className="flex flex-col gap-0.5 text-sm">
        <span className="line-clamp-2 font-medium text-pretty">{name}</span>
        <span className="line-clamp-2 text-muted-foreground">
          {person.character ?? "—"}
        </span>
      </div>
    </Link>
  );
};
