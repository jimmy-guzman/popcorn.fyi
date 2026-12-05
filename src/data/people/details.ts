import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { personDetails } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

const personDetailsFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async (context) => {
    const {
      data: { deathday, homepage, ...rest },
    } = await personDetails({
      client: tmdbClient,
      path: { person_id: context.data },
      throwOnError: true,
    });

    return rest;
  });

export const personDetailsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await personDetailsFn({ data: id }),
    queryKey: ["person", "details", id],
  });
