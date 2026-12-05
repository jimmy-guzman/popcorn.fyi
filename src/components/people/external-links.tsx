import { useSuspenseQuery } from "@tanstack/react-query";

import { ExternalLinks } from "@/components/shared/external-links";
import { personExternalOptions } from "@/data/people/details.external";

interface PersonExternalLinksProps {
  id: number;
}

export const PersonExternalLinks = ({ id }: PersonExternalLinksProps) => {
  const { data } = useSuspenseQuery(personExternalOptions(id));

  return (
    <ExternalLinks imdbUrl={data.imdb_url} wikipediaUrl={data.wikipedia_url} />
  );
};
