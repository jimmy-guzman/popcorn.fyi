import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { personImages } from "@/integrations/tmdb/gen/sdk.gen";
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

const personImagesFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async (context) => {
    const { data } = await personImages({
      client: tmdbClient,
      path: { person_id: context.data },
      throwOnError: true,
    });

    return {
      profiles: data.profiles?.map(toImage),
    };
  });

export const personImagesOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await personImagesFn({ data: id }),
    queryKey: ["people", "details", id, "images"],
  });
