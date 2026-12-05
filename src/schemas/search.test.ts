import * as v from "valibot";

import { SearchSchema } from "./search";

describe("search schema", () => {
  it("should keep a query that parses as a number", () => {
    expect(v.parse(SearchSchema, { q: 1917 })).toStrictEqual({
      page: 1,
      q: "1917",
    });
  });

  it("should keep a text query", () => {
    expect(v.parse(SearchSchema, { q: "dune" })).toStrictEqual({
      page: 1,
      q: "dune",
    });
  });
});
