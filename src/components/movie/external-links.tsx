import { useSuspenseQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { isTruthy } from "remeda";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { movieExternalOptions } from "@/data/movie/details.external";

interface WikipediaButtonProps {
  id: number;
}

export const ExternalLinksSkeleton = () => (
  <>
    <Skeleton className="size-10 md:w-32" />
    <Skeleton className="size-10 md:w-28" />
  </>
);

export const ExternalLinks = ({ id }: WikipediaButtonProps) => {
  const { data } = useSuspenseQuery(movieExternalOptions(id));

  return (
    <>
      {isTruthy(data.wikipedia_url) && (
        <a
          className={cn(buttonVariants({ variant: "outline" }), "gap-2")}
          href={data.wikipedia_url}
          rel="noreferrer"
          target="_blank"
        >
          <span className="sr-only md:not-sr-only">Wikipedia</span>{" "}
          <span className="iconify size-5 simple-icons--wikipedia" />
        </a>
      )}
      {isTruthy(data.imdb_url) && (
        <a
          className={cn(buttonVariants({ variant: "outline" }), "gap-2")}
          href={data.imdb_url}
          rel="noreferrer"
          target="_blank"
        >
          <span className="sr-only md:not-sr-only">IMDb</span>{" "}
          <span className="iconify size-5 simple-icons--imdb" />
        </a>
      )}
    </>
  );
};
