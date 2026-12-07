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
    className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
  >
    {children}
  </ul>
);
