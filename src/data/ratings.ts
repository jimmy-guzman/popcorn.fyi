import { queryOptions } from "@tanstack/react-query";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { getCache } from "@vercel/functions";
import { isNonNullish } from "remeda";
import * as v from "valibot";

import mdblistClient from "@/integrations/mdblist/client";
import { rootRetrieve } from "@/integrations/mdblist/gen/sdk.gen";
import type { RootRetrieveError } from "@/integrations/mdblist/gen/types.gen";
import { humanOnlyMiddleware } from "@/lib/bot-id";
import type { Id } from "@/schemas/id";
import { RatingsInputSchema } from "@/schemas/ratings";

const sources = ["imdb", "tomatoes", "popcorn", "metacritic"] as const;

const MdblistRatingsSchema = v.array(
  v.object({
    source: v.string(),
    value: v.nullable(v.number()),
  }),
);

const RetryAfterSchema = v.pipe(
  v.string(),
  v.toNumber(),
  v.integer(),
  v.minValue(1),
);

// Each limit resets at a fixed time (00:00 UTC, or the next 5-minute mark), so every 429 for one limit carries the same deadline. One shared key would let a 5-minute Retry-After overwrite a running daily one.
const cooldownKeys = {
  "API rate limit exceeded!": "cooldown:window",
  "Daily API limit exceeded!": "cooldown:daily",
} as const;

const RateLimitMessageSchema = v.picklist([
  "API rate limit exceeded!",
  "Daily API limit exceeded!",
]);

// A 429 that names neither limit still sets a Retry-After the account must wait out, so it gets a key of its own.
const otherCooldownKey = "cooldown:other";

/** The cache key a 429's cooldown is stored under, from the limit its body names. */
const cooldownKeyFor = (body: RootRetrieveError | undefined) => {
  const message = body?.error;

  return v.is(RateLimitMessageSchema, message)
    ? cooldownKeys[message]
    : otherCooldownKey;
};

const RatingsSchema = v.array(
  v.object({
    source: v.picklist(sources),
    value: v.number(),
  }),
);

/**
 * Maps an MDBList title lookup to its scores in display order, dropping
 * sources without a value. Returns an empty list for a title MDBList has not
 * indexed, and throws on any other failed response.
 */
const parseRatingsResponse = ({
  data,
  error,
  response,
}: Awaited<ReturnType<typeof rootRetrieve<false>>>) => {
  if (response?.status === 404) {
    return [];
  }

  if (data === undefined) {
    throw new Error(
      `MDBList responded ${response?.status ?? "without a response"}`,
      { cause: error },
    );
  }

  const ratings = v.parse(MdblistRatingsSchema, data.ratings);

  return sources.flatMap((source) => {
    const value = ratings.find((rating) => rating.source === source)?.value;

    return isNonNullish(value) ? [{ source, value }] : [];
  });
};

/**
 * Looks up a title's scores, reusing a cached result for a day. Throws when
 * MDBList fails, and without calling it while a 429's Retry-After is running.
 *
 * @internal
 */
export const getRatings = createServerOnlyFn(
  async ({ id, mediaType }: v.InferOutput<typeof RatingsInputSchema>) => {
    const cache = getCache({ namespace: "mdblist" });
    const key = `${mediaType}:${id}`;
    const hit = v.safeParse(RatingsSchema, await cache.get(key));

    // Entries outlive deploys, so one written in an older shape is looked up again and overwritten.
    if (hit.success) {
      return hit.output;
    }

    // MDBList rate limits the account, not the title, so one 429 pauses every uncached lookup until Retry-After passes.
    const cooldowns = await Promise.all(
      [...Object.values(cooldownKeys), otherCooldownKey].map(
        async (cooldownKey) => await cache.get(cooldownKey),
      ),
    );

    if (cooldowns.some(isNonNullish)) {
      throw new Error("MDBList is rate limited until Retry-After passes");
    }

    const result = await rootRetrieve({
      client: mdblistClient,
      path: {
        media_id: String(id),
        media_provider: "tmdb",
        media_type: mediaType,
      },
    });

    if (result.response?.status === 429) {
      await cache.set(cooldownKeyFor(result.error), true, {
        ttl: v.parse(
          RetryAfterSchema,
          result.response.headers.get("Retry-After"),
        ),
      });
    }

    const ratings = parseRatingsResponse(result);

    // MDBList caps each account's requests per day, and the cap varies by supporter tier, so each title is looked up about once a day per region.
    await cache.set(key, ratings, { ttl: 86_400 });

    return ratings;
  },
);

const ratingsFn = createServerFn({ method: "GET" })
  .middleware([humanOnlyMiddleware])
  .validator(RatingsInputSchema)
  .handler(async ({ data }) => await getRatings(data));

/** The path BotID's browser check must protect for `humanOnlyMiddleware` to pass. */
export const ratingsFnUrl = ratingsFn.url;

export type Rating = Awaited<ReturnType<typeof ratingsFn>>[number];

// MDBList's 429 asks callers to wait for Retry-After, which an immediate retry ignores.
export const movieRatingsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await ratingsFn({ data: { id, mediaType: "movie" } }),
    queryKey: ["movie", "details", id, "ratings"],
    retry: false,
  });

export const tvRatingsOptions = (id: Id) =>
  queryOptions({
    queryFn: async () => await ratingsFn({ data: { id, mediaType: "show" } }),
    queryKey: ["tv", "details", id, "ratings"],
    retry: false,
  });
