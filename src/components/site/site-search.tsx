import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import {
  ArrowRightIcon,
  ClapperboardIcon,
  SearchIcon,
  TvIcon,
  UserIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { isTruthy } from "remeda";
import { useDebounce } from "use-debounce";

import { buttonVariants } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import { searchOptions } from "@/data/search.list";
import { orEmpty } from "@/lib/array";
import { year } from "@/lib/date";
import { hasId } from "@/lib/predicates";
import { tmdbImageUrl } from "@/lib/tmdb-images";

const DEBOUNCE_MS = 300;
const RESULT_LIMIT = 8;

const destinations = {
  movie: {
    icon: ClapperboardIcon,
    label: "Movie",
    to: "/movies/$id",
    untitled: "Untitled movie",
  },
  person: {
    icon: UserIcon,
    label: "Person",
    to: "/people/$id",
    untitled: "Unknown",
  },
  tv: {
    icon: TvIcon,
    label: "TV show",
    to: "/tv-shows/$id",
    untitled: "Untitled TV show",
  },
} as const;

const isDestination = (
  mediaType: string | undefined,
): mediaType is keyof typeof destinations =>
  mediaType !== undefined && mediaType in destinations;

const getTitleDate = (title: {
  media_type?: string;
  release_date?: string;
  first_air_date?: string;
}) => (title.media_type === "tv" ? title.first_air_date : title.release_date);

const thumbnailPath = (result: {
  media_type?: string;
  poster_path?: string;
  profile_path?: string;
}) =>
  result.media_type === "person" ? result.profile_path : result.poster_path;

const isTypingInField = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName));

const describeEmptyList = (
  query: string,
  waiting: boolean,
  failed: boolean,
) => {
  if (query === "") {
    return "Type a title or a name.";
  }

  if (failed && !waiting) {
    return "Search is temporarily unavailable.";
  }

  return waiting ? "Searching…" : `No matches for "${query}".`;
};

export const SiteSearch = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const text = query.trim();
  const [debounced] = useDebounce(text, DEBOUNCE_MS);
  const navigate = useNavigate();

  const { data, isError, isPending } = useQuery({
    ...searchOptions({ page: 1, q: debounced }),
    enabled: debounced !== "",
  });

  const waiting = debounced !== text || isPending;

  const results =
    text === "" || waiting
      ? []
      : orEmpty(data?.results)
          .filter(hasId)
          .flatMap((result) =>
            isDestination(result.media_type)
              ? [{ ...result, destination: destinations[result.media_type] }]
              : [],
          )
          .slice(0, RESULT_LIMIT);

  useEffect(() => {
    const openOnShortcut = (event: KeyboardEvent) => {
      const isPalette = event.key === "k" && (event.metaKey || event.ctrlKey);
      const isSlash = event.key === "/" && !isTypingInField(event.target);

      if (isPalette || isSlash) {
        event.preventDefault();
        setIsOpen(true);
      }
    };

    document.addEventListener("keydown", openOnShortcut);

    return () => {
      document.removeEventListener("keydown", openOnShortcut);
    };
  }, []);

  const close = () => {
    setIsOpen(false);
    setQuery("");
  };

  return (
    <>
      {/* A link, so search still works before hydration: the search page has its own field. */}
      <Link
        aria-label="Search"
        className={cn(
          buttonVariants({ variant: "outline" }),
          "touch-target text-muted-foreground max-md:size-8 max-md:px-0 md:w-64 md:justify-start",
        )}
        onClickCapture={(event) => {
          if (
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          ) {
            return;
          }

          event.preventDefault();
          // HolyLoader treats link clicks that reach the document as navigation.
          event.stopPropagation();
          setIsOpen(true);
        }}
        to="/search"
      >
        <SearchIcon aria-hidden />
        <span className="hidden md:inline">Search titles and people</span>
        <Kbd className="ml-auto hidden md:inline-flex">/</Kbd>
      </Link>
      <CommandDialog
        className="max-h-[calc(100dvh*2/3-1rem)] grid-rows-[minmax(0,1fr)]"
        description="Search movies, TV shows, and people"
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            setIsOpen(true);
          } else {
            close();
          }
        }}
        open={isOpen}
        title="Search"
      >
        <Command label="Search titles and people" shouldFilter={false}>
          <CommandInput
            onValueChange={setQuery}
            placeholder="Search movies, TV shows, and people"
            value={query}
          />
          <CommandList>
            {results.length === 0 ? (
              <output className="block py-6 text-center text-sm">
                {describeEmptyList(text, waiting, isError)}
              </output>
            ) : null}
            {results.length > 0 ? (
              <CommandGroup heading="Top results">
                {results.map((result) => {
                  const Icon = result.destination.icon;
                  const date = getTitleDate(result);
                  const thumbnail = thumbnailPath(result);

                  // A movie carries title fields and a show or person name fields, so one list covers every kind.
                  const name =
                    [
                      result.title,
                      result.original_title,
                      result.name,
                      result.original_name,
                    ]
                      .map((value) => value?.trim())
                      .find(isTruthy) ?? result.destination.untitled;

                  return (
                    <CommandItem
                      key={`${result.media_type}-${result.id}`}
                      onSelect={() => {
                        close();
                        void navigate({
                          params: { id: result.id },
                          to: result.destination.to,
                        });
                      }}
                      value={`${result.media_type}-${result.id}`}
                    >
                      {/* The name follows in the row, so the picture adds nothing to read aloud. */}
                      {isTruthy(thumbnail) ? (
                        <img
                          alt=""
                          className="h-12 w-8 shrink-0 rounded-sm bg-muted object-cover"
                          decoding="async"
                          loading="lazy"
                          src={tmdbImageUrl(thumbnail, "w185")}
                        />
                      ) : (
                        <span className="flex h-12 w-8 shrink-0 items-center justify-center rounded-sm bg-muted">
                          <Icon aria-hidden />
                        </span>
                      )}
                      <span className="min-w-0 flex-1 truncate">{name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {result.destination.label}
                        {isTruthy(date) ? ` · ${year(date)}` : null}
                      </span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ) : null}
            {/* cmdk highlights the first row to mount and keeps it, so this row waits for the results above it. */}
            {text === "" || waiting ? null : (
              <CommandGroup>
                <CommandItem
                  onSelect={() => {
                    close();
                    void navigate({ search: { q: text }, to: "/search" });
                  }}
                  value="all-results"
                >
                  <ArrowRightIcon aria-hidden />
                  See all results for &quot;{text}&quot;
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
};
