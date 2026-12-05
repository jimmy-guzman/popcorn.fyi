import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { tvSeriesSimilar } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

const tvSimilarFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async (context) => {
    const { data } = await tvSeriesSimilar({
      client: tmdbClient,
      path: { series_id: context.data.toString() },
      throwOnError: true,
    });

    return data;
  });

export const tvSimilarOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await tvSimilarFn({ data: id }),
    queryKey: ["tv", "details", id, "similar"],
  });
