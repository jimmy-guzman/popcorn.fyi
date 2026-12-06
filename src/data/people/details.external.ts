import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { urls } from "@/config/urls";
import tmdbClient from "@/integrations/tmdb/client";
import { personExternalIds } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

import { ExternalIdsSchema } from "../external-ids";

const personExternalFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async (context) => {
    const { data } = await personExternalIds({
      client: tmdbClient,
      path: { person_id: context.data },
      throwOnError: true,
    });

    return v.parse(ExternalIdsSchema, {
      imdb_url: isTruthy(data.imdb_id)
        ? `${urls.imdb}/name/${data.imdb_id}`
        : undefined,
      wikidata_id: data.wikidata_id,
    });
  });

export const personExternalOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await personExternalFn({ data: id }),
    queryKey: ["person", "details", id, "external"],
  });
