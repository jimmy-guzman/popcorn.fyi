import type { UIMessage } from "@tanstack/ai-react";
import { Link } from "@tanstack/react-router";
import { isNonNullish, uniqueBy } from "remeda";
import * as v from "valibot";

import { year } from "@/lib/date";
import {
  TitleListSchema,
  TitleSummariesSchema,
  TitleSummarySchema,
} from "@/tools/title-summary";

import { PosterFrame } from "../media/poster-frame";

/** Where a title of each kind lives, and what to call the kind and a title without a name. */
export const titlePages = {
  movie: { label: "Movie", to: "/movies/$id", untitled: "Untitled movie" },
  tv: { label: "TV show", to: "/tv-shows/$id", untitled: "Untitled TV show" },
} as const;

export type Title = v.InferOutput<typeof TitleSummarySchema>;

// A tool returns a list of titles, part of a longer list, or one title's details. Every other result fails to parse.
const ToolTitlesSchema = v.union([
  TitleSummariesSchema,
  v.pipe(
    TitleListSchema,
    v.transform(({ titles }) => titles),
  ),
  v.pipe(
    TitleSummarySchema,
    v.transform((title) => [title]),
  ),
]);

/** Every title a tool returned during the conversation, each one once. */
export const collectTitles = (messages: readonly UIMessage[]) =>
  uniqueBy(
    messages
      .flatMap((message) => message.parts)
      .flatMap((part) => {
        const found = v.safeParse(
          ToolTitlesSchema,
          part.type === "tool-call" ? part.output : undefined,
        );

        return found.success ? found.output : [];
      }),
    (title) => `${title.mediaType}-${title.id}`,
  );

interface ChatTitlesProps {
  titles: Title[];
}

/** A row of poster tiles that scrolls sideways. */
export const ChatTitles = ({ titles }: ChatTitlesProps) => (
  // The padding leaves room for a tile's focus outline, which the scroller would clip.
  <ul className="-m-1 flex scroll-fade-x scrollbar-none gap-3 overflow-x-auto overscroll-x-contain p-1 *:w-24 *:shrink-0">
    {titles.map((title) => {
      const destination = titlePages[title.mediaType];
      const name = title.name ?? destination.untitled;

      return (
        <li key={`${title.mediaType}-${title.id}`}>
          <Link
            aria-label={name}
            className="group flex flex-col gap-1.5 outline-none"
            params={{ id: title.id }}
            to={destination.to}
          >
            <PosterFrame alt={name} path={title.posterPath} />
            <div className="flex flex-col text-xs">
              <span className="line-clamp-2 font-medium text-pretty">
                {name}
              </span>
              <span className="text-muted-foreground tabular-nums">
                {destination.label}
                {isNonNullish(title.releaseDate)
                  ? ` · ${year(title.releaseDate)}`
                  : null}
              </span>
            </div>
          </Link>
        </li>
      );
    })}
  </ul>
);
