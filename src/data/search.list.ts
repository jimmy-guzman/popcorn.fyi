import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import type * as v from "valibot";

import tmdbClient from "@/integrations/tmdb/client";
import { searchMulti } from "@/integrations/tmdb/gen/sdk.gen";
import type { Search } from "@/schemas/search";
import { SearchSchema } from "@/schemas/search";

/** Searches movies, TV shows, and people by text. Throws when TMDB fails. */
export const multiSearch = createServerOnlyFn(
  async ({ page, q }: v.InferOutput<typeof SearchSchema>) => {
    const { data } = await searchMulti({
      client: tmdbClient,
      query: { page, query: q },
      throwOnError: true,
    });

    return data;
  },
);

const searchFn = createServerFn({ method: "GET" })
  .validator(SearchSchema)
  .handler(async ({ data }) => await multiSearch(data));

export const searchOptions = (search: Search) =>
  queryOptions({
    queryFn: async () => await searchFn({ data: search }),
    queryKey: ["search", "list", search],
  });
