import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import tmdbClient from "@/integrations/tmdb/client";
import { companyDetails } from "@/integrations/tmdb/gen/sdk.gen";
import type { Id } from "@/schemas/id";
import { IdSchema } from "@/schemas/id";

const companyFn = createServerFn({ method: "GET" })
  .validator(IdSchema)
  .handler(async (context) => {
    const { data } = await companyDetails({
      client: tmdbClient,
      path: { company_id: context.data },
      throwOnError: true,
    });

    return { name: data.name };
  });

export const companyOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await companyFn({ data: id }),
    queryKey: ["company", "details", id],
  });
