import { useQuery } from "@tanstack/react-query";
import { PopcornIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import type { movieRatingsOptions, Rating } from "@/data/ratings";

const sourceLabels = {
  imdb: {
    format: (value: number) => value.toFixed(1),
    icon: <span className="iconify size-4 simple-icons--imdb" />,
    name: "IMDb rating",
  },
  metacritic: {
    format: String,
    icon: <span className="iconify size-4 simple-icons--metacritic" />,
    name: "Metascore",
  },
  popcorn: {
    format: (value: number) => `${value}%`,
    icon: <PopcornIcon className="size-4" />,
    name: "Rotten Tomatoes audience score",
  },
  tomatoes: {
    format: (value: number) => `${value}%`,
    icon: <span className="iconify size-4 simple-icons--rottentomatoes" />,
    name: "Rotten Tomatoes critics score",
  },
} satisfies Record<
  Rating["source"],
  { format: (value: number) => string; icon: ReactNode; name: string }
>;

interface ExternalRatingsProps {
  // Movie and TV ratings options share one type, so the movie factory stands in for both.
  options: ReturnType<typeof movieRatingsOptions>;
}

/**
 * Third-party scores for a title. Ratings supplement the page, so a failed
 * lookup renders nothing instead of reaching the route's error boundary.
 */
export const ExternalRatings = ({ options }: ExternalRatingsProps) => {
  const { data, isPending } = useQuery(options);

  if (isPending) {
    return <Skeleton className="h-5 w-40" />;
  }

  if (data === undefined || data.length === 0) {
    return null;
  }

  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1">
      {data.map(({ source, value }) => (
        <li
          className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums"
          key={source}
        >
          <span
            aria-hidden
            className="inline-flex text-muted-foreground"
            title={sourceLabels[source].name}
          >
            {sourceLabels[source].icon}
          </span>
          <span className="sr-only">{sourceLabels[source].name} </span>
          {sourceLabels[source].format(value)}
        </li>
      ))}
    </ul>
  );
};
