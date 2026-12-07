import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { trendingAll } from "@/integrations/tmdb/gen/sdk.gen";
import { orEmpty } from "@/lib/array";

const trendingAllFn = createServerFn({ method: "GET" }).handler(async () => {
  const {
    data: { results },
  } = await trendingAll({
    client: tmdbClient,
    path: { time_window: "day" },
    throwOnError: true,
  });

  return orEmpty(results);
});

export const trendingAllOptions = () =>
  queryOptions({
    queryFn: async () => await trendingAllFn(),
    queryKey: ["trending", "list"],
  });
