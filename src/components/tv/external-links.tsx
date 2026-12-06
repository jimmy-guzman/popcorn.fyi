import { useQuery } from "@tanstack/react-query";

import {
  ExternalLinks,
  ExternalLinksSkeleton,
} from "@/components/shared/external-links";
import { tvExternalOptions } from "@/data/tv/details.external";

interface TVShowExternalLinksProps {
  id: number;
}

/**
 * Links to a TV show's pages on other sites. The links supplement the page, so
 * a failed lookup renders nothing instead of reaching the route's error
 * boundary.
 */
export const TVShowExternalLinks = ({ id }: TVShowExternalLinksProps) => {
  const { data, isPending } = useQuery(tvExternalOptions(id));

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
