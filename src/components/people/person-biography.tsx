import { useState } from "react";
import { isTruthy } from "remeda";

import { Button } from "@/components/ui/button";

/** About five lines at the page's reading width. */
const PREVIEW_LENGTH = 400;

const TRAILING_PARTIAL_WORD = /\s+\S*$/u;

interface PersonBiographyProps {
  biography: string;
}

/** Shows the opening of a long biography until the visitor asks for the rest. */
export const PersonBiography = ({ biography }: PersonBiographyProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLong = biography.length > PREVIEW_LENGTH;

  return (
    <div className="flex max-w-prose flex-col items-start gap-3">
      <div className="flex flex-col gap-4 text-pretty text-muted-foreground">
        {isLong && !isExpanded ? (
          <p>
            {biography
              .slice(0, PREVIEW_LENGTH)
              .replace(TRAILING_PARTIAL_WORD, "")}
            …
          </p>
        ) : (
          biography
            .split("\n")
            .filter(isTruthy)
            .map((paragraph, index) => <p key={index}>{paragraph}</p>)
        )}
      </div>
      {isLong ? (
        <Button
          aria-expanded={isExpanded}
          className="touch-target"
          onClick={() => {
            setIsExpanded(!isExpanded);
          }}
          size="sm"
          variant="outline"
        >
          {isExpanded ? "Show less" : "Read full biography"}
        </Button>
      ) : null}
    </div>
  );
};
