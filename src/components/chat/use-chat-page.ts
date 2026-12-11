import { useMatch } from "@tanstack/react-router";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { ChatPageSchema } from "@/schemas/chat";

interface Filters {
  company: string | undefined;
  from: string | undefined;
  genre: string | undefined;
  language: string | undefined;
  page: number;
  region: string;
  service: string | undefined;
  sort: string;
  until: string | undefined;
}

// The address holds an id as text.
const toId = (value: string | undefined) =>
  isTruthy(value) ? Number(value) : undefined;

/** The filters, order, and page number of a discover page, or nothing when one holds a value its controls cannot set, as an address edited by hand can. */
const readDiscoverPage = (mediaType: "movie" | "tv", filters: Filters) => {
  const page = v.safeParse(ChatPageSchema, {
    companyId: toId(filters.company),
    genreId: toId(filters.genre),
    kind: "discover",
    language: filters.language,
    mediaType,
    page: filters.page,
    releasedFrom: filters.from,
    releasedTo: filters.until,
    serviceId: toId(filters.service),
    sortBy: filters.sort,
    watchRegion: filters.region,
  });

  return page.success ? page.output : undefined;
};

/** The page the address matches, when it is one the assistant can be told about and it did not fail to load. A page that was not found can still come back, and `useAskPage` leaves it out. */
export const useChatPage = () => {
  const movie = useMatch({ from: "/_layout/movies/$id", shouldThrow: false });
  const show = useMatch({ from: "/_layout/tv-shows/$id", shouldThrow: false });
  const person = useMatch({ from: "/_layout/people/$id", shouldThrow: false });

  const collection = useMatch({
    from: "/_layout/collections/$id",
    shouldThrow: false,
  });

  const movies = useMatch({
    from: "/_layout/movies/discover/_layout",
    shouldThrow: false,
  });

  const shows = useMatch({
    from: "/_layout/tv-shows/discover/_layout",
    shouldThrow: false,
  });

  // A page that failed to load keeps its match, and its id would fail every question.
  if (movie && movie.status !== "error") {
    return { id: movie.params.id, kind: "movie" } as const;
  }

  if (show && show.status !== "error") {
    return { id: show.params.id, kind: "tv" } as const;
  }

  if (person && person.status !== "error") {
    return { id: person.params.id, kind: "person" } as const;
  }

  if (collection && collection.status !== "error") {
    return { id: collection.params.id, kind: "collection" } as const;
  }

  if (movies) {
    return readDiscoverPage("movie", {
      company: movies.search.with_companies,
      from: movies.search.primary_release_date_gte,
      genre: movies.search.with_genres,
      language: movies.search.with_original_language,
      page: movies.search.page,
      region: movies.search.watch_region,
      service: movies.search.with_watch_providers,
      sort: movies.search.sort_by,
      until: movies.search.primary_release_date_lte,
    });
  }

  return shows
    ? readDiscoverPage("tv", {
        company: shows.search.with_companies,
        from: shows.search.first_air_date_gte,
        genre: shows.search.with_genres,
        language: shows.search.with_original_language,
        page: shows.search.page,
        region: shows.search.watch_region,
        service: shows.search.with_watch_providers,
        sort: shows.search.sort_by,
        until: shows.search.first_air_date_lte,
      })
    : undefined;
};
