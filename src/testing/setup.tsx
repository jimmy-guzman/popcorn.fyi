import "@testing-library/jest-dom/vitest";
import { server } from "./mocks/server";

beforeEach(() => {
  Object.defineProperty(globalThis, "origin", {
    configurable: true,
    value: "http://localhost:3000",
    writable: true,
  });

  // happy-dom has no FontFaceSet. Components listen on it for late web fonts, and no font ever loads here. Server tests run without a document.
  if ("document" in globalThis) {
    Object.defineProperty(document, "fonts", {
      configurable: true,
      value: new EventTarget(),
    });
  }
});

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
