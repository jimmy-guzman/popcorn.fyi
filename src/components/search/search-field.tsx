import { useNavigate } from "@tanstack/react-router";
import { SearchIcon } from "lucide-react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useDebouncedCallback } from "use-debounce";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";

const DEBOUNCE_MS = 300;

interface SearchFieldProps {
  /** The query in the address bar. */
  query: string;
}

/** Searches as the visitor types, and keeps the query in the address bar. */
export const SearchField = ({ query }: SearchFieldProps) => {
  const previousQuery = useRef(query);
  const pendingQuery = useRef<string | null>(null);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const search = useDebouncedCallback((next: string) => {
    pendingQuery.current = next === query ? null : next;
    void navigate({ replace: true, search: { q: next }, to: "/search" });
  }, DEBOUNCE_MS);

  useLayoutEffect(() => {
    if (previousQuery.current === query) {
      return;
    }

    previousQuery.current = query;

    // A local navigation can finish after the visitor has typed the next character.
    if (pendingQuery.current !== query && inputRef.current) {
      search.cancel();
      inputRef.current.value = query;
    }

    pendingQuery.current = null;
  }, [query, search]);

  // Hydration keeps text typed before React loaded but fires no onChange for it.
  useEffect(() => {
    const input = inputRef.current;

    if (input && input.value !== input.defaultValue) {
      search(input.value.trim());
    }
  }, [search]);

  return (
    <search className="w-full max-w-xl">
      {/* A real form, so Enter still searches before hydration. */}
      <form
        action="/search"
        onSubmit={(event) => {
          event.preventDefault();

          if (!inputRef.current) {
            return;
          }

          search(inputRef.current.value.trim());
          search.flush();
        }}
      >
        <Label className="sr-only" htmlFor="search-field">
          Search movies, TV shows, and people
        </Label>
        <InputGroup>
          <InputGroupInput
            autoComplete="off"
            id="search-field"
            name="q"
            onChange={(event) => {
              search(event.target.value.trim());
            }}
            placeholder="Search movies, TV shows, and people"
            ref={inputRef}
            type="search"
            defaultValue={query}
          />
          <InputGroupAddon align="inline-start">
            <SearchIcon aria-hidden />
          </InputGroupAddon>
        </InputGroup>
      </form>
    </search>
  );
};
