import { useSuspenseQuery } from "@tanstack/react-query";

import { ExternalLinks } from "@/components/shared/external-links";
import { movieExternalOptions } from "@/data/movie/details.external";

interface MovieExternalLinksProps {
  id: number;
}

export const MovieExternalLinks = ({ id }: MovieExternalLinksProps) => {
  const { data } = useSuspenseQuery(movieExternalOptions(id));

  return (
    <ExternalLinks imdbUrl={data.imdb_url} wikipediaUrl={data.wikipedia_url} />
  );
};
