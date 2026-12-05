import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { urls } from "@/config/urls";
import tmdbClient from "@/integrations/tmdb/client";
import { movieExternalIds } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

import { wikipediaFn } from "../wikipedia";

const movieExternalFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async (context) => {
    const { data } = await movieExternalIds({
      client: tmdbClient,
      path: { movie_id: context.data },
      throwOnError: true,
    });

    const base = {
      imdb_id: data.imdb_id,
      imdb_url: isTruthy(data.imdb_id)
        ? `${urls.imdb}/title/${data.imdb_id}`
        : undefined,
      wikidata_id: v.parse(v.nullish(v.string()), data.wikidata_id),
      wikipedia_url: null,
    };

    if (!isTruthy(base.wikidata_id)) {
      return base;
    }

    try {
      return {
        ...base,
        wikipedia_url: await wikipediaFn({ data: base.wikidata_id }),
      };
    } catch {
      return base;
    }
  });

export const movieExternalOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await movieExternalFn({ data: id }),
    queryKey: ["movie", "details", id, "external"],
  });
