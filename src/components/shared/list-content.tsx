import type { HTMLAttributes, ReactNode } from "react";

interface ListContentProps extends Omit<
  HTMLAttributes<HTMLUListElement>,
  "classname" | "role"
> {
  children: ReactNode;
}

/** Grid list. Wrap each child in an `<li>`. */
export const ListContent = ({ children, ...props }: ListContentProps) => (
  <ul
    {...props}
    className="grid grid-cols-2 place-content-center content-start justify-center gap-4 md:grid-cols-3 md:gap-8 lg:grid-cols-5"
  >
    {children}
  </ul>
);
