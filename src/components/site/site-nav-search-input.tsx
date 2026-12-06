import { useMatch, useNavigate, useRouter } from "@tanstack/react-router";
import { SearchIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { isNonNullish } from "remeda";
import { useDebounce } from "use-debounce";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";

const DEBOUNCE_MS = 500;

export const SiteNavSearchInput = () => {
  const match = useMatch({ from: "/_layout/search", shouldThrow: false });
  const [query, setQuery] = useState(match?.search.q ?? "");
  const [value] = useDebounce(query, DEBOUNCE_MS);
  const navigate = useNavigate();
  const router = useRouter();
  const isOnSearch = isNonNullish(match);
  const [wasOnSearch, setWasOnSearch] = useState(isOnSearch);
  const inputRef = useRef<HTMLInputElement>(null);

  // Hydration keeps text typed before React loaded but fires no onChange for it.
  useEffect(() => {
    const input = inputRef.current;

    // Copying an unchanged value leaves a queued update that React replays after the leave-search reset.
    if (input && input.value !== input.defaultValue) {
      setQuery(input.value);
    }
  }, []);

  if (wasOnSearch !== isOnSearch) {
    setWasOnSearch(isOnSearch);

    if (!isOnSearch) {
      setQuery("");
    } else if (query === "") {
      setQuery(match.search.q);
    }
  }

  useEffect(() => {
    const { pathname, search: current } = router.state.location;
    const isOnSearchPath = pathname === "/search";

    if (value.trim() === "" || (isOnSearchPath && current.q === value)) {
      return;
    }

    void navigate({
      replace: isOnSearchPath,
      search: { q: value },
      to: "/search",
    });
  }, [value, navigate, router]);

  return (
    <search
      aria-label="Site search"
      className="w-[min(100%,18rem)] shrink md:w-56 lg:w-64"
    >
      <Label className="sr-only" htmlFor="site-search">
        Search movies and TV shows
      </Label>
      <InputGroup className="w-full">
        <InputGroupInput
          id="site-search"
          onChange={(event) => {
            setQuery(event.target.value);
          }}
          onKeyDown={(event) => {
            const isSubmit =
              event.key === "Enter" && !event.nativeEvent.isComposing;

            if (isSubmit && query.trim() !== "") {
              void navigate({
                replace: router.state.location.pathname === "/search",
                search: { q: query },
                to: "/search",
              });
            }
          }}
          placeholder="Search…"
          ref={inputRef}
          type="search"
          value={query}
        />
        <InputGroupAddon align="inline-start">
          <SearchIcon aria-hidden />
        </InputGroupAddon>
      </InputGroup>
    </search>
  );
};
