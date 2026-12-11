import * as v from "valibot";

/** The last page TMDB serves of any list, however many it counts. */
export const MAX_PAGE = 500;

/** A page number TMDB serves. */
export const PageSchema = v.pipe(
  v.number(),
  v.integer(),
  v.minValue(1),
  v.maxValue(MAX_PAGE),
);

export const PaginationSchema = v.object({
  page: v.optional(v.fallback(PageSchema, 1), 1),
});

export type Pagination = v.InferInput<typeof PaginationSchema>;
