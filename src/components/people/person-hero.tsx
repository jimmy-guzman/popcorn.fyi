import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

import { MediaBackdropStrip } from "../media/media-backdrop-strip";
import { MediaType } from "../media/media-type";

interface PersonHeroProps {
  person: {
    backdrop_path?: string;
    id: number;
    known_for_department?: string;
    media_type?: string;
    name?: string;
  };
}

export const PersonHero = ({ person }: PersonHeroProps) => (
  <MediaBackdropStrip backdropPath={person.backdrop_path}>
    <div className="flex w-full justify-end gap-2">
      <MediaType mediaType={person.media_type} />
    </div>
    <h1 className="text-4xl text-pretty wrap-break-word sm:text-5xl lg:text-7xl">
      {person.name}
    </h1>
    <p>Known for {person.known_for_department}</p>
    <Link
      className={buttonVariants()}
      params={{ id: person.id }}
      to="/people/$id"
    >
      Details <ArrowRightIcon data-icon="inline-end" />
    </Link>
  </MediaBackdropStrip>
);
