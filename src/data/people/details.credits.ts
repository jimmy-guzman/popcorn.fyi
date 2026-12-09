import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { personCombinedCredits } from "@/integrations/tmdb/gen/sdk.gen";
import type { PersonCombinedCreditsResponse } from "@/integrations/tmdb/gen/types.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

export type PersonCredits = PersonCombinedCreditsResponse;

/** Lists the movies and TV shows a person worked on. Throws when TMDB fails or has no such id. */
export const getPersonCredits = createServerOnlyFn(async (id: number) => {
  const { data } = await personCombinedCredits({
    client: tmdbClient,
    path: { person_id: id.toString() },
    throwOnError: true,
  });

  return data;
});

const personCreditsFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async ({ data }) => await getPersonCredits(data));

export const personCreditsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await personCreditsFn({ data: id }),
    queryKey: ["people", "details", id, "credits"],
  });
