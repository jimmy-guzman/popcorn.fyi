import { createClient, createConfig } from "@/integrations/wikidata/gen/client";

const wikiDataClient = createClient(
  createConfig({
    baseUrl: "https://www.wikidata.org/w/rest.php/wikibase",
    headers: {
      "Accept-Encoding": "gzip,deflate",
      // Wikimedia's User-Agent policy asks for contact details and throttles generic agents.
      "User-Agent": "popcorn.fyi (https://github.com/jimmy-guzman/popcorn.fyi)",
    },
  }),
);

export default wikiDataClient;
