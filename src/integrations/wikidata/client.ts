import "@tanstack/react-start/server-only";
import { site } from "@/config/site";
import { urls } from "@/config/urls";
import { createClient, createConfig } from "@/integrations/wikidata/gen/client";

const wikiDataClient = createClient(
  createConfig({
    baseUrl: `${urls.wikidata}/w/rest.php/wikibase`,
    headers: {
      "Accept-Encoding": "gzip,deflate",
      // Wikimedia's User-Agent policy asks for contact details and throttles generic agents.
      "User-Agent": `${site.title} (${urls.github})`,
    },
  }),
);

export default wikiDataClient;
