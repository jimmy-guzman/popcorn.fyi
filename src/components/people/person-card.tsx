import { Link } from "@tanstack/react-router";
import { isNonNullish, isTruthy } from "remeda";

import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { tmdbImageUrl } from "@/lib/tmdb-images";

import { CardImageFallback } from "../media/card-image-fallback";
import { MediaType } from "../media/media-type";

interface PersonCardProps {
  person: {
    id: number;
    known_for_department?: string;
    media_type?: string;
    name?: string;
    popularity?: number;
    profile_path?: string;
  };
}

export const PersonCard = ({ person }: PersonCardProps) => (
  <Link
    aria-label={person.name}
    className="block h-full outline-none hover:ring-2 hover:ring-foreground/20 focus-visible:ring-2 focus-visible:ring-ring"
    params={{ id: person.id }}
    to="/people/$id"
  >
    <Card className="h-full" size="sm">
      {isTruthy(person.profile_path) ? (
        <img
          alt={person.name ?? ""}
          className="aspect-2/3 w-full shrink-0 object-cover"
          decoding="async"
          loading="lazy"
          src={tmdbImageUrl(person.profile_path, "w500")}
        />
      ) : (
        <CardImageFallback />
      )}
      <CardHeader>
        <CardTitle>{person.name}</CardTitle>
        <CardDescription>
          Known for {person.known_for_department ?? "N/A"}
          {isNonNullish(person.popularity)
            ? ` · Popularity ${person.popularity.toFixed(1)}`
            : null}
        </CardDescription>
        <CardAction>
          <MediaType mediaType={person.media_type} />
        </CardAction>
      </CardHeader>
    </Card>
  </Link>
);
