import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { Link, useRouter } from "@tanstack/react-router";
import { CloudAlertIcon } from "lucide-react";
import { useEffect } from "react";
import * as v from "valibot";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import { NotFound } from "./not-found";

const TMDB_RESOURCE_NOT_FOUND = 34;

const NotFoundSchema = v.union([
  v.object({ status: v.literal(404) }),
  v.object({ status_code: v.literal(TMDB_RESOURCE_NOT_FOUND) }),
]);

export const Error = ({ error }: ErrorComponentProps) => {
  const router = useRouter();
  const queryErrorResetBoundary = useQueryErrorResetBoundary();

  useEffect(() => {
    globalThis.reportError?.(error);
  }, [error]);

  useEffect(() => {
    queryErrorResetBoundary.reset();
  }, [queryErrorResetBoundary]);

  if (v.is(NotFoundSchema, error)) {
    return <NotFound />;
  }

  return (
    <section className="flex min-h-[60svh]">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CloudAlertIcon />
          </EmptyMedia>
          <EmptyTitle>
            <h1>This page didn&apos;t load</h1>
          </EmptyTitle>
          <EmptyDescription>
            The data for this page didn&apos;t come through. Try again, or go
            back to the home page.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              onClick={() => {
                void router.invalidate();
              }}
              type="button"
            >
              Try again
            </Button>
            <Link className={buttonVariants({ variant: "outline" })} to="/">
              Go to home page
            </Link>
          </div>
        </EmptyContent>
      </Empty>
    </section>
  );
};
