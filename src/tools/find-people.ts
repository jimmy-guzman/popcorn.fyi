import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import { isTruthy } from "remeda";
import * as v from "valibot";

import { searchPeople } from "@/data/person.search";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

const RESULT_LIMIT = 5;

// TMDB sends a TV show's name here, which its OpenAPI types leave out.
interface KnownFor {
  name?: string;
  title?: string;
}

const listKnownFor = (titles: KnownFor[] | undefined) =>
  orEmpty(titles)
    .map((title) => title.title ?? title.name)
    .filter(isTruthy);

export const findPeople = toolDefinition({
  description:
    "Find actors, directors, and other people by name, best match first. Use it to get a person's id.",
  inputSchema: toStandardJsonSchema(
    v.object({
      name: v.pipe(v.string(), v.minLength(1), v.maxLength(100)),
    }),
  ),
  name: "find_people",
  outputSchema: toStandardJsonSchema(
    v.array(
      v.object({
        department: v.optional(v.string()),
        id: v.number(),
        knownFor: v.array(v.string()),
        name: v.optional(v.string()),
      }),
    ),
  ),
}).server(async ({ name }) => {
  const people = await searchPeople(name);

  return people
    .filter(hasId)
    .slice(0, RESULT_LIMIT)
    .map((person) => ({
      department: isTruthy(person.known_for_department)
        ? person.known_for_department
        : undefined,
      id: person.id,
      knownFor: listKnownFor(person.known_for),
      name: isTruthy(person.name) ? person.name : undefined,
    }));
});
