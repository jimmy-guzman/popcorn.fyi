import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig([
  {
    input: "https://developer.themoviedb.org/openapi/tmdb-api.json",
    output: {
      entryFile: false,
      path: "src/integrations/tmdb/gen",
    },
  },
  {
    // Wikimedia's User-Agent policy asks for contact details and throttles generic agents, which has failed regeneration with a 429 under Node's default agent.
    input: {
      fetch: {
        headers: {
          "User-Agent":
            "popcorn.fyi (https://github.com/jimmy-guzman/popcorn.fyi)",
        },
      },
      path: "https://www.wikidata.org/w/rest.php/wikibase/v1/openapi.json",
    },
    output: {
      entryFile: false,
      path: "src/integrations/wikidata/gen",
    },
  },
  {
    input: "https://api.mdblist.com/schema/?format=json",
    output: {
      entryFile: false,
      path: "src/integrations/mdblist/gen",
    },
    // The spec covers lists, scrobbling and social endpoints; popcorn reads only the title lookup.
    parser: {
      filters: {
        operations: {
          include: ["GET /{media_provider}/{media_type}/{media_id}/"],
        },
      },
    },
  },
]);
