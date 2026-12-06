import * as v from "valibot";

export const WikidataIdSchema = v.pipe(v.string(), v.regex(/^Q\d+$/u));
