// @vitest-environment node
// The tool calls server-only functions, so under happy-dom the Start plugin swaps them for stubs that throw.

import { http, HttpResponse } from "msw";

import { server } from "@/testing/mocks/server";

import { findServices } from "./find-services";

describe("find_services tool", () => {
  it("should return the services whose name has every word, most prominent first, once each", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/watch/providers/movie", () =>
        HttpResponse.json({
          results: [
            {
              display_priorities: { US: 28 },
              provider_id: 1825,
              provider_name: "HBO Max Amazon Channel",
            },
            {
              display_priorities: { US: 4 },
              provider_id: 337,
              provider_name: "Disney Plus",
            },
            {
              display_priorities: { US: 11 },
              provider_id: 1899,
              provider_name: "HBO Max",
            },
          ],
        }),
      ),
      http.get("https://api.themoviedb.org/3/watch/providers/tv", () =>
        HttpResponse.json({
          results: [
            {
              display_priorities: { US: 11 },
              provider_id: 1899,
              provider_name: "HBO Max",
            },
          ],
        }),
      ),
    );

    await expect(
      findServices.execute?.({ name: "hbo max" }),
    ).resolves.toStrictEqual([
      { id: 1899, name: "HBO Max" },
      { id: 1825, name: "HBO Max Amazon Channel" },
    ]);
  });

  it("should match a plus sign to the word plus", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/watch/providers/movie", () =>
        HttpResponse.json({
          results: [
            {
              display_priorities: { US: 4 },
              provider_id: 337,
              provider_name: "Disney Plus",
            },
          ],
        }),
      ),
      http.get("https://api.themoviedb.org/3/watch/providers/tv", () =>
        HttpResponse.json({ results: [] }),
      ),
    );

    await expect(
      findServices.execute?.({ name: "Disney+" }),
    ).resolves.toStrictEqual([{ id: 337, name: "Disney Plus" }]);
  });

  it("should match a name written outside the Latin alphabet", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/watch/providers/movie", () =>
        HttpResponse.json({
          results: [
            {
              display_priorities: { US: 4 },
              provider_id: 8,
              provider_name: "Netflix",
            },
            {
              display_priorities: { US: 9 },
              provider_id: 117,
              provider_name: "Кинопоиск",
            },
          ],
        }),
      ),
      http.get("https://api.themoviedb.org/3/watch/providers/tv", () =>
        HttpResponse.json({ results: [] }),
      ),
    );

    await expect(
      findServices.execute?.({ name: "Кинопоиск" }),
    ).resolves.toStrictEqual([{ id: 117, name: "Кинопоиск" }]);
  });

  it("should return nothing for a name with no words in it", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/watch/providers/movie", () =>
        HttpResponse.json({
          results: [
            {
              display_priorities: { US: 4 },
              provider_id: 8,
              provider_name: "Netflix",
            },
          ],
        }),
      ),
      http.get("https://api.themoviedb.org/3/watch/providers/tv", () =>
        HttpResponse.json({ results: [] }),
      ),
    );

    await expect(
      findServices.execute?.({ name: "..." }),
    ).resolves.toStrictEqual([]);
  });

  it("should find a service that only TV shows are on", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/watch/providers/movie", () =>
        HttpResponse.json({ results: [] }),
      ),
      http.get("https://api.themoviedb.org/3/watch/providers/tv", () =>
        HttpResponse.json({
          results: [
            {
              display_priorities: { US: 9 },
              provider_id: 283,
              provider_name: "Crunchyroll",
            },
          ],
        }),
      ),
    );

    await expect(
      findServices.execute?.({ name: "crunchyroll" }),
    ).resolves.toStrictEqual([{ id: 283, name: "Crunchyroll" }]);
  });

  it("should return nothing for a service the United States does not have", async () => {
    server.use(
      http.get("https://api.themoviedb.org/3/watch/providers/movie", () =>
        HttpResponse.json({
          results: [
            {
              display_priorities: { FR: 1 },
              provider_id: 381,
              provider_name: "Canal+",
            },
          ],
        }),
      ),
      http.get("https://api.themoviedb.org/3/watch/providers/tv", () =>
        HttpResponse.json({ results: [] }),
      ),
    );

    await expect(
      findServices.execute?.({ name: "Canal+" }),
    ).resolves.toStrictEqual([]);
  });
});
