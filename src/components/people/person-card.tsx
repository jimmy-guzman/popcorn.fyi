import { Link } from "@tanstack/react-router";
import { isTruthy } from "remeda";

import { PosterFrame } from "../media/poster-frame";

interface PersonCardProps {
  /** Names the type in a list that mixes movies, TV shows, and people. */
  kind?: string;
  person: {
    id: number;
    known_for_department?: string;
    name?: string;
    profile_path?: string;
  };
}

export const PersonCard = ({ kind, person }: PersonCardProps) => {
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
        <span className="text-muted-foreground">
          {isTruthy(kind) ? `${kind} · ` : null}
          {person.known_for_department ?? "N/A"}
        </span>
      </div>
    </Link>
  );
};
