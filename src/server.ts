import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { FastResponse } from "srvx";

import { CDN_CACHE_CONTROL } from "@/start";

globalThis.Response = FastResponse;

// Server-function replies carry their own header from the function middleware in src/start.ts, since a failed call still answers 200.
const isCacheablePage = (request: Request, response: Response) =>
  request.method === "GET" &&
  response.ok &&
  !new URL(request.url).pathname.startsWith("/_serverFn/");

export default createServerEntry({
  async fetch(request) {
    const response = await handler.fetch(request);

    if (isCacheablePage(request, response)) {
      response.headers.set("Cache-Control", CDN_CACHE_CONTROL);
    }

    return response;
  },
});
