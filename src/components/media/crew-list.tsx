import { Link } from "@tanstack/react-router";
import { isTruthy } from "remeda";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { tmdbImageUrl } from "@/lib/tmdb-images";

import { CardImageFallback } from "./card-image-fallback";

interface CrewListProps {
  crew: {
    id: number;
    job?: string;
    name?: string;
    profile_path?: string;
  }[];
}

export const CrewList = ({ crew }: CrewListProps) => (
  <ul
    aria-labelledby="crew"
    id="crew-list"
    className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
  >
    {crew.map((person) => {
      const name = [person.name?.trim()].find(isTruthy) ?? "Unknown";

      return (
        <li key={`${person.id}-${person.job ?? ""}`}>
          <Link
            aria-label={name}
            className="block h-full outline-none hover:ring-2 hover:ring-foreground/20 focus-visible:ring-2 focus-visible:ring-ring"
            params={{ id: person.id }}
            to="/people/$id"
          >
            <Card className="h-full" size="sm">
              {isTruthy(person.profile_path) ? (
                <img
                  alt={name}
                  className="aspect-2/3 w-full shrink-0 object-cover"
                  decoding="async"
                  loading="lazy"
                  src={tmdbImageUrl(person.profile_path, "w500")}
                />
              ) : (
                <CardImageFallback className="-mt-(--card-spacing)" />
              )}
              <CardHeader>
                <CardTitle>{name}</CardTitle>
                <CardDescription>{person.job}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </li>
      );
    })}
  </ul>
);
