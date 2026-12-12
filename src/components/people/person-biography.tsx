import { cn } from "cn";
import { useState } from "react";
import { isNonNullish, isTruthy } from "remeda";

import { Button } from "@/components/ui/button";

interface PersonBiographyProps {
  biography: string;
}

/** Shows the first six lines of a biography until the visitor asks for the rest. */
export const PersonBiography = ({ biography }: PersonBiographyProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);

  return (
    <div className="flex max-w-prose flex-col items-start gap-3">
      <div
        className={cn(
          "space-y-4 text-pretty text-muted-foreground",
          !isExpanded && "line-clamp-6",
        )}
        // Whether six lines hold the text depends on the width, so the button follows the layout as it changes. Only the clamped text can overflow, so the expanded text keeps the last answer, and the button stays in place, with its focus, when it folds the text away.
        ref={(text) => {
          const observer = new ResizeObserver((entries) => {
            for (const { target } of entries) {
              if (!isExpanded) {
                setIsClamped(target.scrollHeight > target.clientHeight);
              }
            }
          });

          if (isNonNullish(text)) {
            observer.observe(text);
          }

          return () => {
            observer.disconnect();
          };
        }}
      >
        {biography
          .split("\n")
          .filter(isTruthy)
          .map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
      </div>
      {isExpanded || isClamped ? (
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
