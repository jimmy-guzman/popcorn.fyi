import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { personDetails } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

/** Looks up a person. Throws when TMDB fails or has no such id. */
export const getPersonDetails = createServerOnlyFn(async (id: number) => {
  const { data } = await personDetails({
    client: tmdbClient,
    path: { person_id: id },
    throwOnError: true,
  });

  return data;
});

const personDetailsFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async (context) => {
    const { deathday, homepage, ...rest } = await getPersonDetails(
      context.data,
    );

    return rest;
  });

export const personDetailsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await personDetailsFn({ data: id }),
    queryKey: ["person", "details", id],
  });
