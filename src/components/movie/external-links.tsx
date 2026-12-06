import { useQuery } from "@tanstack/react-query";

import {
  ExternalLinks,
  ExternalLinksSkeleton,
} from "@/components/shared/external-links";
import { movieExternalOptions } from "@/data/movie/details.external";

interface MovieExternalLinksProps {
  id: number;
}

/**
 * Links to a movie's pages on other sites. The links supplement the page, so
 * a failed lookup renders nothing instead of reaching the route's error
 * boundary.
 */
export const MovieExternalLinks = ({ id }: MovieExternalLinksProps) => {
  const { data, isPending } = useQuery(movieExternalOptions(id));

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
