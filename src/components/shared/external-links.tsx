import { isTruthy } from "remeda";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface ExternalLinksProps {
  imdbUrl?: string | null;
  wikipediaUrl?: string | null;
}

export const ExternalLinksSkeleton = () => (
  <>
    <Skeleton className="h-8 w-24" />
    <Skeleton className="h-8 w-20" />
  </>
);

export const ExternalLinks = ({
  imdbUrl,
  wikipediaUrl,
}: ExternalLinksProps) => (
  <>
    {isTruthy(wikipediaUrl) && (
      <a
        className={buttonVariants({ variant: "outline" })}
        href={wikipediaUrl}
        rel="noreferrer"
        target="_blank"
      >
        Wikipedia{" "}
        <span
          className="iconify size-4 simple-icons--wikipedia"
          data-icon="inline-end"
        />
      </a>
    )}
    {isTruthy(imdbUrl) && (
      <a
        className={buttonVariants({ variant: "outline" })}
        href={imdbUrl}
        rel="noreferrer"
        target="_blank"
      >
        IMDb{" "}
        <span
          className="iconify size-4 simple-icons--imdb"
          data-icon="inline-end"
        />
      </a>
    )}
  </>
);
