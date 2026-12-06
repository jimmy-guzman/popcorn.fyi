import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { FastResponse } from "srvx";

globalThis.Response = FastResponse;

// Every page and GET server function returns the same public data to every visitor, so the CDN can answer repeat requests without invoking a function.
const CDN_CACHE_CONTROL = "public, s-maxage=3600, stale-while-revalidate=86400";

export default createServerEntry({
  async fetch(request) {
    const response = await handler.fetch(request);

    if (request.method === "GET" && response.ok) {
      response.headers.set("Cache-Control", CDN_CACHE_CONTROL);
    }

    return response;
  },
});
