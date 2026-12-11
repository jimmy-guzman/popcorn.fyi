import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { genreTvList } from "@/integrations/tmdb/gen/sdk.gen";
import { orEmpty } from "@/lib/array";

/** Lists TMDB's TV genres. Throws when TMDB fails. */
export const getTvGenres = createServerOnlyFn(async () => {
  const { data } = await genreTvList({
    client: tmdbClient,
    throwOnError: true,
  });

  return orEmpty(data.genres);
});

const tvGenresFn = createServerFn({ method: "GET" }).handler(
  async () => await getTvGenres(),
);

export const tvGenresOptions = () =>
  queryOptions({
    queryFn: async () => await tvGenresFn(),
    queryKey: ["tv", "genres", "list"],
  });
