import * as v from "valibot";

import { PaginationSchema } from "./pagination";

export const SearchSchema = v.intersect([
  PaginationSchema,
  v.object({
    q: v.optional(
      v.fallback(
        v.pipe(
          v.union([v.string(), v.number(), v.boolean()]),
          v.transform(String),
        ),
        "",
      ),
      "",
    ),
  }),
]);

export type Search = v.InferInput<typeof SearchSchema>;
