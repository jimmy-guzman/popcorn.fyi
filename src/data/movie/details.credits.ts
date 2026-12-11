import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { movieCredits } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

/** Lists a movie's cast and crew. Throws when TMDB fails or has no such id. */
export const getMovieCredits = createServerOnlyFn(async (id: number) => {
  const { data } = await movieCredits({
    client: tmdbClient,
    path: { movie_id: id },
    throwOnError: true,
  });

  return data;
});

const movieCreditsFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async ({ data }) => await getMovieCredits(data));

export const movieCreditsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await movieCreditsFn({ data: id }),
    queryKey: ["movie", "details", id, "credits"],
  });
