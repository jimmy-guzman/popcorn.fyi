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
    input: "https://www.wikidata.org/w/rest.php/wikibase/v1/openapi.json",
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
