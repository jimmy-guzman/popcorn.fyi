import {
  hashKey,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import type { QueryKey, UseSuspenseQueryOptions } from "@tanstack/react-query";
import { CatchBoundary } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { Suspense } from "react";

interface ShelfQueryProps<T, K extends QueryKey> {
  children: (data: T) => ReactElement | null;
  options: UseSuspenseQueryOptions<T, Error, T, K>;
}

const ShelfContent = <T, K extends QueryKey>({
  children,
  options,
}: ShelfQueryProps<T, K>) => {
  const { data } = useSuspenseQuery(options);

  return children(data);
};

const hideShelf = () => null;

/** A failed shelf leaves the title details and the other shelf available. */
export const ShelfQuery = <T, K extends QueryKey>({
  children,
  options,
}: ShelfQueryProps<T, K>) => {
  const client = useQueryClient();

  return (
    <CatchBoundary
      errorComponent={hideShelf}
      getResetKey={() => hashKey(options.queryKey)}
      onCatch={() => {
        client.removeQueries({ queryKey: options.queryKey, exact: true });
      }}
    >
      <Suspense fallback={null}>
        <ShelfContent options={options}>{children}</ShelfContent>
      </Suspense>
    </CatchBoundary>
  );
};
