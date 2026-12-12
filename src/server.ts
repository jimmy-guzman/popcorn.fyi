import {
  createStartHandler,
  defaultStreamHandler,
} from "@tanstack/react-start/server";
import { createServerEntry } from "@tanstack/react-start/server-entry";
import { FastResponse } from "srvx";

import { CDN_CACHE_CONTROL, isServerFnRequest } from "@/start";

globalThis.Response = FastResponse;

// The handler the default server entry wraps. Built here, so its failures reach this entry before Start's catch logs them.
const startFetch = createStartHandler(defaultStreamHandler);

// Server-function replies carry their own header from the function middleware in src/start.ts, since a failed call still answers 200.
const isCacheablePage = (request: Request, response: Response) =>
  request.method === "GET" && response.ok && !isServerFnRequest(request);

// Start rethrows the abort reason when a client hangs up mid-response, and its catch logs any error without an HTTP status. A closed tab or a cancelled preload is routine, so it answers without that log. Nobody reads the reply, and 499 is the status nginx records for a client that closed the connection.
const fetchUnlessAborted = async (request: Request) => {
  try {
    return await startFetch(request);
  } catch (error) {
    if (request.signal.aborted && error === request.signal.reason) {
      return new Response(null, { status: 499 });
    }

    throw error;
  }
};

export default createServerEntry({
  async fetch(request) {
    const response = await fetchUnlessAborted(request);

    if (isCacheablePage(request, response)) {
      response.headers.set("Cache-Control", CDN_CACHE_CONTROL);
    }

    return response;
  },
});
