import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { tvSeriesCredits } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

/** Lists a TV show's cast and crew. Throws when TMDB fails or has no such id. */
export const getTvCredits = createServerOnlyFn(async (id: number) => {
  const { data } = await tvSeriesCredits({
    client: tmdbClient,
    path: { series_id: id },
    throwOnError: true,
  });

  return data;
});

const tvCreditsFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async ({ data }) => await getTvCredits(data));

export const tvCreditsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await tvCreditsFn({ data: id }),
    queryKey: ["tv", "details", id, "credits"],
  });
