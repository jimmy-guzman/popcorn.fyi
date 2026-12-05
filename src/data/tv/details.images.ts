import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { tvSeriesImages } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

const toImage = (image: {
  file_path?: string;
  height?: number;
  width?: number;
}) => ({
  filePath: image.file_path,
  height: image.height,
  width: image.width,
});

const tvImagesFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async (context) => {
    const { data } = await tvSeriesImages({
      client: tmdbClient,
      path: { series_id: context.data },
      throwOnError: true,
    });

    return {
      backdrops: data.backdrops?.map(toImage),
      posters: data.posters?.map(toImage),
    };
  });

export const tvImagesOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await tvImagesFn({ data: id }),
    queryKey: ["tv", "details", id, "images"],
  });
