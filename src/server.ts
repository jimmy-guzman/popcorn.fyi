import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { FastResponse } from "srvx";

globalThis.Response = FastResponse;

export default createServerEntry({
  async fetch(request) {
    return await handler.fetch(request);
  },
});
