import { cn } from "cn";
import type { ReactNode } from "react";
import { isTruthy } from "remeda";

import { tmdbImageUrl } from "@/lib/tmdb-images";

interface MediaBackdropStripProps {
  backdropPath?: null | string;
  /** Break out of `main` horizontal padding (`p-4`). */
  bleed?: boolean;
  /** Applied to the bleed wrapper when `bleed` is true (e.g. `hidden md:block` on detail pages). */
  bleedClassName?: string;
  children?: ReactNode;
  className?: string;
  innerClassName?: string;
}

const MediaBackdropStrip = ({
  backdropPath,
  bleed = false,
  bleedClassName,
  children,
  className,
  innerClassName,
}: MediaBackdropStripProps) => {
  const hasBackdrop = Boolean(backdropPath);
  const showShell = hasBackdrop || Boolean(children);

  if (!showShell) {
    return null;
  }

  const isHeroContent = Boolean(children);

  const inner = (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-muted",
        isHeroContent && "min-h-[70dvh]",
        !isHeroContent && hasBackdrop && "min-h-[calc(100dvh-5rem)]",
        isHeroContent
          ? "flex flex-col items-center justify-center rounded px-4 py-12 text-center sm:px-8 sm:py-16"
          : "rounded",
        className,
        innerClassName,
      )}
    >
      {isTruthy(backdropPath) ? (
        <img
          alt=""
          className="absolute inset-0 size-full object-cover"
          fetchPriority="high"
          src={tmdbImageUrl(backdropPath, "w1280")}
        />
      ) : null}
      {hasBackdrop ? (
        <div
          aria-hidden
          className={cn(
            "absolute inset-0",
            isHeroContent
              ? "bg-linear-to-t from-black/80 via-black/50 to-black/25"
              : "bg-black/25",
          )}
        />
      ) : null}
      {isTruthy(children) ? (
        <div
          className={cn(
            "relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center gap-5",
            hasBackdrop
              ? "dark text-foreground [&_h1]:drop-shadow-md [&_p]:drop-shadow-md"
              : "text-foreground",
          )}
        >
          {children}
        </div>
      ) : null}
    </div>
  );

  if (bleed) {
    return (
      <div
        className={cn("-mx-4 w-[calc(100%+2rem)] max-w-none", bleedClassName)}
      >
        {inner}
      </div>
    );
  }

  return inner;
};

export { MediaBackdropStrip };
