import { useSuspenseQuery } from "@tanstack/react-query";

import { ExternalLinks } from "@/components/shared/external-links";
import { tvExternalOptions } from "@/data/tv/details.external";

interface TVShowExternalLinksProps {
  id: number;
}

export const TVShowExternalLinks = ({ id }: TVShowExternalLinksProps) => {
  const { data } = useSuspenseQuery(tvExternalOptions(id));

  return (
    <ExternalLinks imdbUrl={data.imdb_url} wikipediaUrl={data.wikipedia_url} />
  );
};
