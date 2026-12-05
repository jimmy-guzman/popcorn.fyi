import { cn } from "cn";
import type { ReactNode } from "react";

interface ProseProps {
  children: ReactNode;
  size?: "lg" | "sm";
}

export const Prose = ({ children, size }: ProseProps) => (
  <div
    className={cn("prose prose-neutral dark:prose-invert", {
      "prose-lg": size === "lg",
      "prose-sm": size === "sm",
    })}
  >
    {children}
  </div>
);
