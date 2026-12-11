import { toolDefinition } from "@tanstack/ai";
import { toStandardJsonSchema } from "@valibot/to-json-schema";
import { isNonNullish, isTruthy, sortBy, uniqueBy } from "remeda";
import * as v from "valibot";

import { region } from "@/config/region";
import { getMovieProviders } from "@/data/movie/providers.list";
import { getTvProviders } from "@/data/tv/providers.list";

const RESULT_LIMIT = 10;

// Visitors write "Disney+" and TMDB writes "Disney Plus", so both read as the same words.
const toWords = (text: string) =>
  text
    .toLowerCase()
    .replaceAll("+", " plus ")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(isTruthy);

export const findServices = toolDefinition({
  description: `Find streaming services available in ${region.name} by name, most prominent first. Use it to get service ids for discover_titles. It matches whole words, so search for the shortest distinctive name, such as "Netflix" or "HBO Max". A service can have several entries, such as a channel sold through another service.`,
  inputSchema: toStandardJsonSchema(
    v.object({
      name: v.pipe(v.string(), v.minLength(1), v.maxLength(100)),
    }),
  ),
  name: "find_services",
  outputSchema: toStandardJsonSchema(
    v.array(v.object({ id: v.number(), name: v.string() })),
  ),
}).server(async ({ name }) => {
  const wanted = toWords(name);

  // A name of punctuation alone has no words, and every service has all of none.
  if (wanted.length === 0) {
    return [];
  }

  const [movieServices, tvServices] = await Promise.all([
    getMovieProviders(),
    getTvProviders(),
  ]);

  const inRegion = [...movieServices, ...tvServices].flatMap((service) => {
    const rank = service.display_priorities?.[region.code];

    return isNonNullish(rank) &&
      isNonNullish(service.provider_id) &&
      isTruthy(service.provider_name)
      ? [{ id: service.provider_id, name: service.provider_name, rank }]
      : [];
  });

  const services = uniqueBy(inRegion, (service) => service.id);

  return sortBy(services, (service) => service.rank)
    .filter((service) => {
      const words = toWords(service.name);

      return wanted.every((word) => words.includes(word));
    })
    .slice(0, RESULT_LIMIT)
    .map((service) => ({ id: service.id, name: service.name }));
});
