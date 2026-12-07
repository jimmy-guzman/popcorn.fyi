import { useNavigate } from "@tanstack/react-router";
import { SearchIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
  const [value, setValue] = useState(query);
  const [lastQuery, setLastQuery] = useState(query);
  const [sentQuery, setSentQuery] = useState(query);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const search = useDebouncedCallback((next: string) => {
    setSentQuery(next);
    void navigate({ replace: true, search: { q: next }, to: "/search" });
  }, DEBOUNCE_MS);

  const type = (next: string) => {
    setValue(next);
    search(next.trim());
  };

  // A query this field did not send came from elsewhere, like the command palette.
  if (lastQuery !== query) {
    setLastQuery(query);

    if (query !== sentQuery) {
      setValue(query);
    }
  }

  // Hydration keeps text typed before React loaded but fires no onChange for it.
  useEffect(() => {
    const input = inputRef.current;

    if (input && input.value !== input.defaultValue) {
      setValue(input.value);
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
          search(value.trim());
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
              type(event.target.value);
            }}
            placeholder="Search movies, TV shows, and people"
            ref={inputRef}
            type="search"
            value={value}
          />
          <InputGroupAddon align="inline-start">
            <SearchIcon aria-hidden />
          </InputGroupAddon>
        </InputGroup>
      </form>
    </search>
  );
};
