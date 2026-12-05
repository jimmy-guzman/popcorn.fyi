import "@testing-library/jest-dom/vitest";
import { server } from "./mocks/server";

beforeEach(() => {
  Object.defineProperty(globalThis, "origin", {
    configurable: true,
    value: "http://localhost:3000",
    writable: true,
  });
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
