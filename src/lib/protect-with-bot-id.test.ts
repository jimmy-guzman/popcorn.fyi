import { delay, http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { botIdFetch, protectWithBotId } from "./protect-with-bot-id";

describe(botIdFetch, () => {
  it("should not send a request whose signal is already aborted", async () => {
    let otherSent = 0;

    server.use(
      http.get("*/_serverFn/other", () => {
        otherSent += 1;

        return HttpResponse.text("other");
      }),
    );

    const controller = new AbortController();

    controller.abort();

    await expect(
      botIdFetch("/_serverFn/other", { signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(otherSent).toBe(0);
  });

  it("should stop a request when its signal aborts", async () => {
    server.use(
      http.get("*/_serverFn/other", async () => {
        await delay("infinite");

        return HttpResponse.text("other");
      }),
    );

    const controller = new AbortController();

    const request = botIdFetch("/_serverFn/other", {
      signal: controller.signal,
    });

    controller.abort();

    await expect(request).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe(protectWithBotId, () => {
  it("should fail the requests waiting on a failed BotID script, restart the ones waiting when BotID starts over, and leave sent requests alone", async () => {
    const scriptLoads = [
      new HttpResponse(null, { status: 404 }),
      new HttpResponse("window.V_C.push({ b: 1, v: '', e: '', d: 0 })", {
        headers: { "content-type": "text/javascript" },
      }),
      new HttpResponse(null, { status: 404 }),
      new HttpResponse("window.V_C.push({ b: 1, v: '', e: '', d: 0 })", {
        headers: { "content-type": "text/javascript" },
      }),
    ];

    const heldScriptRequested = Promise.withResolvers<undefined>();
    const heldScriptReleased = Promise.withResolvers<undefined>();
    let scriptRequests = 0;

    const slowArrived = Promise.withResolvers<undefined>();
    let ratingsSent = 0;

    server.use(
      http.get("*/a-4-a/c.js", async () => {
        scriptRequests += 1;

        // The fourth load is still pending when BotID starts its check over, so its result no longer matters.
        if (scriptRequests === 4) {
          heldScriptRequested.resolve(undefined);
          await heldScriptReleased.promise;

          return new HttpResponse(null, { status: 404 });
        }

        return scriptLoads.shift();
      }),
      http.get("*/_serverFn/ratings", () => {
        ratingsSent += 1;

        return HttpResponse.text("ratings");
      }),
      http.get("*/_serverFn/slow", async () => {
        slowArrived.resolve(undefined);
        await delay(300);

        return HttpResponse.text("slow");
      }),
      http.get("*/_serverFn/other", () => HttpResponse.text("other")),
    );
    // With both settings on, happy-dom loads a script asynchronously as a browser does, so the second request starts while the first load is pending.
    window.happyDOM.settings.disableJavaScriptFileLoading = false;
    window.happyDOM.settings.enableJavaScriptEvaluation = true;
    // oxlint-disable-next-line landmines-testing/no-test-doubles -- keeps the real fetch: happy-dom makes it read-only, where a browser lets BotID patch it.
    Object.defineProperty(window, "fetch", {
      configurable: true,
      value: window.fetch,
      writable: true,
    });
    protectWithBotId({
      protect: [
        { method: "GET", path: "/_serverFn/ratings" },
        { method: "GET", path: "/_serverFn/slow" },
      ],
    });

    const duringFailedLoad = await Promise.allSettled([
      botIdFetch("/_serverFn/ratings"),
      botIdFetch("/_serverFn/ratings"),
      fetch("/_serverFn/other"),
    ]);

    expect(duringFailedLoad.map(({ status }) => status)).toStrictEqual([
      "rejected",
      "rejected",
      "fulfilled",
    ]);

    await botIdFetch("/_serverFn/ratings");

    const slow = botIdFetch("/_serverFn/slow");

    await slowArrived.promise;
    window.dispatchEvent(new Event("online"));

    await expect(botIdFetch("/_serverFn/ratings")).rejects.toThrow(
      "BotID did not send the request",
    );
    const slowResponse = await slow;

    await expect(slowResponse.text()).resolves.toBe("slow");

    const restarted = Promise.all([
      botIdFetch("/_serverFn/ratings"),
      botIdFetch("/_serverFn/ratings"),
    ]);

    // The first request waits on BotID's script and the second on its pending check when BotID starts over.
    await heldScriptRequested.promise;
    window.dispatchEvent(new Event("online"));

    const restartedResponses = await restarted;

    heldScriptReleased.resolve(undefined);

    await expect(
      Promise.all(
        restartedResponses.map(async (response) => await response.text()),
      ),
    ).resolves.toStrictEqual(["ratings", "ratings"]);
    // One request after the failed load, and the two restarted ones; the two abandoned during the failed load never went out.
    expect(ratingsSent).toBe(3);
  });
});
