import * as v from "valibot";

import { IdSchema } from "./id";

export const RatingsInputSchema = v.object({
  id: IdSchema,
  mediaType: v.picklist(["movie", "show"]),
});
