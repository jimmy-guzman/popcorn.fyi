import { cn } from "cn";
import type { ReactNode } from "react";

interface ProseProps {
  children: ReactNode;
  size?: "lg" | "sm";
}

export const Prose = ({ children, size }: ProseProps) => (
  <article
    className={cn("prose prose-neutral dark:prose-invert", {
      "prose-lg": size === "lg",
      "prose-sm": size === "sm",
    })}
  >
    {children}
  </article>
);
