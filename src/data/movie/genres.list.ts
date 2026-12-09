import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { genreMovieList } from "@/integrations/tmdb/gen/sdk.gen";
import { orEmpty } from "@/lib/array";

/** Lists TMDB's movie genres. Throws when TMDB fails. */
export const getMovieGenres = createServerOnlyFn(async () => {
  const { data } = await genreMovieList({
    client: tmdbClient,
    throwOnError: true,
  });

  return orEmpty(data.genres);
});

const movieGenresFn = createServerFn({ method: "GET" }).handler(
  async () => await getMovieGenres(),
);

export const movieGenresOptions = () =>
  queryOptions({
    queryFn: async () => await movieGenresFn(),
    queryKey: ["movie", "genres", "list"],
  });
