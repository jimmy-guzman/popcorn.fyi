import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { tvSeriesTopRatedList } from "@/integrations/tmdb/gen/sdk.gen";
import type { Pagination } from "@/schemas/pagination";
import { PaginationSchema } from "@/schemas/pagination";

const tvTopRatedFn = createServerFn({ method: "GET" })
  .validator(PaginationSchema)
  .handler(async (context) => {
    const { data } = await tvSeriesTopRatedList({
      client: tmdbClient,
      query: context.data,
      throwOnError: true,
    });

    return data;
  });

export const tvTopRatedOptions = (query: Pagination) =>
  queryOptions({
    queryFn: async () => await tvTopRatedFn({ data: query }),
    queryKey: ["tv", "list", "top-rated", query],
  });
