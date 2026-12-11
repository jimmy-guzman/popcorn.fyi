import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { movieDetails } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

/** Looks up a movie. Throws when TMDB fails or has no such id. */
export const getMovieDetails = createServerOnlyFn(async (id: number) => {
  const { data } = await movieDetails({
    client: tmdbClient,
    path: { movie_id: id },
    throwOnError: true,
  });

  return data;
});

const movieDetailsFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async ({ data }) => await getMovieDetails(data));

export const movieDetailsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await movieDetailsFn({ data: id }),
    queryKey: ["movie", "details", id],
  });
