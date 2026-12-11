import * as v from "valibot";

import { PaginationSchema } from "./pagination";

describe("Pagination schema", () => {
  it.each([1, 3, 500])("should keep page %s", (page) => {
    expect(v.parse(PaginationSchema, { page })).toStrictEqual({ page });
  });

  it.each([0, -1, 1.5, 501, "abc", undefined])(
    "should fall back to the first page for %s, which TMDB does not serve",
    (page) => {
      expect(v.parse(PaginationSchema, { page })).toStrictEqual({ page: 1 });
    },
  );
});
