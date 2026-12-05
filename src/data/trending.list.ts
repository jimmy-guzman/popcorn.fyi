import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { pipe, shuffle, take } from "remeda";

import tmdbClient from "@/integrations/tmdb/client";
import { trendingAll } from "@/integrations/tmdb/gen/sdk.gen";

const TRENDING_FETCH_LIMIT = 15;
const TRENDING_PREVIEW_LIMIT = 6;

const trendingAllFn = createServerFn({ method: "GET" }).handler(async () => {
  const {
    data: { results = [] },
  } = await trendingAll({
    client: tmdbClient,
    path: { time_window: "day" },
    throwOnError: true,
  });

  return pipe(
    results,
    take(TRENDING_FETCH_LIMIT),
    shuffle(),
    take(TRENDING_PREVIEW_LIMIT),
  );
});

export const trendingAllOptions = () =>
  queryOptions({
    queryFn: async () => await trendingAllFn(),
    queryKey: ["trending", "list"],
  });
