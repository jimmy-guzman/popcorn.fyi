import { Link, useRouter } from "@tanstack/react-router";
import { MapPinOffIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export const NotFound = () => {
  const router = useRouter();

  return (
    <section className="flex min-h-[60svh]">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MapPinOffIcon />
          </EmptyMedia>
          <EmptyTitle>
            <h1>Page not found</h1>
          </EmptyTitle>
          <EmptyDescription>
            There&apos;s nothing at this address. The link may be wrong, or the
            page may have been removed from TMDB.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex flex-wrap justify-center gap-2">
            <Link className={buttonVariants()} to="/">
              Go to home page
            </Link>
            <Button
              onClick={() => {
                router.history.back();
              }}
              type="button"
              variant="outline"
            >
              Go back
            </Button>
          </div>
        </EmptyContent>
      </Empty>
    </section>
  );
};
