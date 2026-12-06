import { cn } from "cn";
import type { ReactNode } from "react";
import { isTruthy } from "remeda";

import { tmdbImageUrl } from "@/lib/tmdb-images";

interface MediaBackdropStripProps {
  backdropPath?: null | string;
  children?: ReactNode;
  className?: string;
}

const MediaBackdropStrip = ({
  backdropPath,
  children,
  className,
}: MediaBackdropStripProps) => {
  const hasBackdrop = Boolean(backdropPath);
  const showShell = hasBackdrop || Boolean(children);

  if (!showShell) {
    return null;
  }

  const isHeroContent = Boolean(children);

  return (
    <div
      className={cn(
        // overflow-clip, not overflow-hidden: a scroll container loses aspect-ratio's content-based min height, so taller hero content would be cut off instead of growing the box.
        "relative aspect-video w-full overflow-clip rounded bg-muted",
        isHeroContent &&
          "flex flex-col items-center justify-end px-4 py-12 text-center sm:px-8 sm:py-16",
        className,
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
          className="absolute inset-0 bg-linear-to-t from-background via-background/70 to-transparent sm:via-30% sm:to-60% sm:dark:via-50% sm:dark:to-100%"
        />
      ) : null}
      {isTruthy(children) ? (
        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center gap-5 text-foreground">
          {children}
        </div>
      ) : null}
    </div>
  );
};

export { MediaBackdropStrip };
