import { Link, useRouter } from "@tanstack/react-router";

import { Button, buttonVariants } from "@/components/ui/button";

import { Prose } from "./prose";

export const NotFound = () => {
  const router = useRouter();

  return (
    <section className="grid min-h-[60svh] place-content-center">
      <div className="flex flex-col gap-6">
        <Prose>
          <h1>Page not found</h1>
          <p>
            There&apos;s nothing at this address. The link may be wrong, or the
            page may have been removed from TMDB.
          </p>
        </Prose>
        <div className="flex flex-wrap gap-2">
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
      </div>
    </section>
  );
};
