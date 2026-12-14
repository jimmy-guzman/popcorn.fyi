import {
  hashKey,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import type { QueryKey, UseSuspenseQueryOptions } from "@tanstack/react-query";
import { CatchBoundary } from "@tanstack/react-router";
import type { ReactElement, ReactNode } from "react";
import { Suspense } from "react";

interface ShelfContentProps<T, K extends QueryKey> {
  children: (data: T) => ReactElement | null;
  options: UseSuspenseQueryOptions<T, Error, T, K>;
}

interface ShelfQueryProps<T, K extends QueryKey> extends ShelfContentProps<
  T,
  K
> {
  /** The shelf's placeholder while its query loads. */
  fallback: ReactNode;
}

const ShelfContent = <T, K extends QueryKey>({
  children,
  options,
}: ShelfContentProps<T, K>) => {
  const { data } = useSuspenseQuery(options);

  return children(data);
};

const hideShelf = () => null;

/** A failed shelf leaves the title details and the other shelf available. */
export const ShelfQuery = <T, K extends QueryKey>({
  children,
  fallback,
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
      <Suspense fallback={fallback}>
        <ShelfContent options={options}>{children}</ShelfContent>
      </Suspense>
    </CatchBoundary>
  );
};
