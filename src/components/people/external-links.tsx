import { useQuery } from "@tanstack/react-query";

import {
  ExternalLinks,
  ExternalLinksSkeleton,
} from "@/components/shared/external-links";
import { personExternalOptions } from "@/data/people/details.external";

interface PersonExternalLinksProps {
  id: number;
}

/**
 * Links to a person's pages on other sites. The links supplement the page, so
 * a failed lookup renders nothing instead of reaching the route's error
 * boundary.
 */
export const PersonExternalLinks = ({ id }: PersonExternalLinksProps) => {
  const { data, isPending } = useQuery(personExternalOptions(id));

  if (isPending) {
    return <ExternalLinksSkeleton />;
  }

  if (data === undefined) {
    return null;
  }

  return (
    <ExternalLinks imdbUrl={data.imdb_url} wikipediaUrl={data.wikipedia_url} />
  );
};
