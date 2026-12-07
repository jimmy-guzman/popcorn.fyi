import type { ReactNode } from "react";
import { isTruthy } from "remeda";

import { tmdbImageUrl } from "@/lib/tmdb-images";

interface MediaFeatureProps {
  /** The link to the featured title. */
  action: ReactNode;
  backdropPath?: string;
  /** Says why the title is featured, above its name. */
  eyebrow: string;
  genres?: ReactNode;
  /** The title's own lettering, drawn over the artwork. */
  logoPath?: string;
  overview?: string;
  title: string;
}

/**
 * The page's lead title. The text sits beside the image instead of over it,
 * so it stays readable in both themes without a scrim.
 */
export const MediaFeature = ({
  action,
  backdropPath,
  eyebrow,
  genres,
  logoPath,
  overview,
  title,
}: MediaFeatureProps) => (
  <section className="grid items-center gap-6 md:grid-cols-[3fr_2fr] md:gap-10">
    <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
      {isTruthy(backdropPath) ? (
        <img
          alt=""
          className="size-full object-cover"
          fetchPriority="high"
          src={tmdbImageUrl(backdropPath, "w1280")}
        />
      ) : null}
      {isTruthy(logoPath) ? (
        // The scrim is black in both themes: it darkens a photograph, not a surface.
        <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/70 via-black/10 to-transparent p-4 lg:p-6">
          <img
            alt=""
            className="max-h-1/3 max-w-1/2 object-contain object-bottom-left drop-shadow-lg"
            src={tmdbImageUrl(logoPath, "w500")}
          />
        </div>
      ) : null}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-foreground/10 ring-inset"
      />
    </div>
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">{eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance lg:text-4xl">
          {title}
        </h1>
      </div>
      {isTruthy(overview) ? (
        <p className="line-clamp-4 max-w-prose text-pretty text-muted-foreground">
          {overview}
        </p>
      ) : null}
      {genres}
      {action}
    </div>
  </section>
);
