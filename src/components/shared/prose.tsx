import type { ReactNode } from "react";

import { cn } from "cn";

interface ProseProps {
  children: ReactNode;
  size?: "lg" | "sm";
}

export const Prose = ({ children, size }: ProseProps) => {
  return (
    <article
      className={cn("prose prose-neutral dark:prose-invert", {
        "prose-lg": size === "lg",
        "prose-sm": size === "sm",
      })}
    >
      {children}
    </article>
  );
};
