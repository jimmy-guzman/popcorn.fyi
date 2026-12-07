import { Link, useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import { ListFilterIcon, SearchXIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { isTruthy } from "remeda";

import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { year } from "@/lib/date";
import type { FilmographySort, FilmographyTitle } from "@/lib/filmography";
import { countDepartments, sortFilmography } from "@/lib/filmography";
import { tmdbImageUrl } from "@/lib/tmdb-images";
import type { FilmographySearch } from "@/schemas/filmography";

const ALL_DEPARTMENTS = "all";

const sorts = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Title A to Z", value: "title" },
] satisfies { label: string; value: FilmographySort }[];

const types = [
  { label: "All", value: undefined },
  { label: "Movies", value: "movie" },
  { label: "TV shows", value: "tv" },
] satisfies { label: string; value: FilmographySearch["type"] }[];

const chipClassName = (isActive: boolean) =>
  cn(
    buttonVariants({ size: "sm", variant: isActive ? "secondary" : "ghost" }),
    "touch-target",
    !isActive && "text-muted-foreground",
  );

const describeSeries = (title: FilmographyTitle) => {
  if (title.mediaType !== "tv") {
    return null;
  }

  if (!isTruthy(title.episodeCount)) {
    return "TV show";
  }

  return `TV show · ${title.episodeCount} ${title.episodeCount === 1 ? "episode" : "episodes"}`;
};

const mentions = (title: FilmographyTitle, text: string) => {
  const needle = text.trim().toLocaleLowerCase();

  return [title.title ?? "", ...title.roles].some((value) =>
    value.toLocaleLowerCase().includes(needle),
  );
};

interface PersonFilmographyProps {
  id: number;
  /** The department TMDB says the person is known for. */
  knownFor?: string;
  search: FilmographySearch;
  titles: FilmographyTitle[];
}

export const PersonFilmography = ({
  id,
  knownFor,
  search,
  titles,
}: PersonFilmographyProps) => {
  const [text, setText] = useState("");
  const filterInput = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Hydration keeps text typed before React loaded but fires no onChange for it.
  useEffect(() => {
    const input = filterInput.current;

    if (input && input.value !== input.defaultValue) {
      setText(input.value);
    }
  }, []);
  const departments = countDepartments(titles, knownFor);
  // The page opens on the work the person is known for. Every other credit is one click away.
  const department = search.department ?? departments[0]?.name;
  const sort = search.sort ?? "newest";

  const hasBothTypes =
    titles.some((title) => title.mediaType === "movie") &&
    titles.some((title) => title.mediaType === "tv");

  const visible = sortFilmography(
    titles.filter(
      (title) =>
        (department === ALL_DEPARTMENTS ||
          title.departments.some((name) => name === department)) &&
        (search.type === undefined || title.mediaType === search.type) &&
        mentions(title, text),
    ),
    sort,
  );

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Department" className="flex flex-wrap gap-1">
        {[{ count: titles.length, name: ALL_DEPARTMENTS }, ...departments].map(
          ({ count, name }) => (
            <Link
              aria-current={name === department ? "true" : undefined}
              className={chipClassName(name === department)}
              key={name}
              params={{ id }}
              replace
              resetScroll={false}
              search={{ ...search, department: name }}
              to="/people/$id/credits"
            >
              {name === ALL_DEPARTMENTS ? "All" : name}
              <span className="text-muted-foreground tabular-nums">
                {count}
              </span>
            </Link>
          ),
        )}
      </nav>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <InputGroup className="w-full sm:w-64">
          <InputGroupInput
            aria-label="Filter credits by title or role"
            onChange={(event) => {
              setText(event.target.value);
            }}
            placeholder="Filter by title or role"
            ref={filterInput}
            type="search"
            value={text}
          />
          <InputGroupAddon align="inline-start">
            <ListFilterIcon aria-hidden />
          </InputGroupAddon>
        </InputGroup>
        {hasBothTypes || search.type !== undefined ? (
          <nav aria-label="Type" className="flex gap-1">
            {types.map(({ label, value }) => (
              <Link
                aria-current={value === search.type ? "true" : undefined}
                className={chipClassName(value === search.type)}
                key={label}
                params={{ id }}
                replace
                resetScroll={false}
                search={{ ...search, type: value }}
                to="/people/$id/credits"
              >
                {label}
              </Link>
            ))}
          </nav>
        ) : null}
        <div className="ml-auto flex items-center gap-3">
          <p
            aria-live="polite"
            className="text-sm text-muted-foreground tabular-nums"
          >
            {visible.length} {visible.length === 1 ? "title" : "titles"}
          </p>
          <Select
            items={sorts}
            onValueChange={(value) => {
              void navigate({
                params: { id },
                replace: true,
                resetScroll: false,
                search: { ...search, sort: value ?? undefined },
                to: "/people/$id/credits",
              });
            }}
            value={sort}
          >
            <SelectTrigger
              aria-label="Sort credits"
              className="touch-target"
              size="sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectGroup>
                {sorts.map(({ label, value }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
      {visible.length > 0 ? (
        <ol className="flex flex-col divide-y border-y">
          {visible.map((title) => {
            const series = describeSeries(title);

            return (
              <li
                className="flex items-center gap-2 py-0.5"
                key={`${title.mediaType}-${title.id}`}
              >
                <span className="w-12 shrink-0 text-sm text-muted-foreground tabular-nums">
                  {isTruthy(title.date) ? year(title.date) : "—"}
                </span>
                <Item
                  render={
                    <Link
                      params={{ id: title.id }}
                      to={
                        title.mediaType === "movie"
                          ? "/movies/$id"
                          : "/tv-shows/$id"
                      }
                    />
                  }
                  size="sm"
                >
                  <ItemMedia>
                    {isTruthy(title.posterPath) ? (
                      <img
                        alt=""
                        className="h-12 w-8 rounded-sm bg-muted object-cover"
                        decoding="async"
                        loading="lazy"
                        src={tmdbImageUrl(title.posterPath, "w185")}
                      />
                    ) : (
                      <div className="h-12 w-8 rounded-sm bg-muted" />
                    )}
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{title.title ?? "Untitled"}</ItemTitle>
                    {title.roles.length > 0 ? (
                      <ItemDescription>
                        {title.roles.join(", ")}
                      </ItemDescription>
                    ) : null}
                  </ItemContent>
                  {isTruthy(series) ? (
                    <ItemContent className="hidden sm:flex">
                      <ItemDescription>{series}</ItemDescription>
                    </ItemContent>
                  ) : null}
                </Item>
              </li>
            );
          })}
        </ol>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle>No credits match</EmptyTitle>
            <EmptyDescription>
              Pick another department or type, or clear the filter.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
};
