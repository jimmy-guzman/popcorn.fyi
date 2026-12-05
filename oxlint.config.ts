import { defineConfig } from "oxlint";
import core from "ultracite/oxlint/core";
import playwright from "ultracite/oxlint/playwright";
import react from "ultracite/oxlint/react";
import tanstack from "ultracite/oxlint/tanstack";
import vitest from "ultracite/oxlint/vitest";

export default defineConfig({
  env: core.env,
  extends: [core, react, tanstack, vitest, playwright],
  ignorePatterns: [
    ...core.ignorePatterns,
    "**/gen/**/index.ts",
    "**/components/ui/**",
    ".agents/**",
    ".claude/**",
  ],
  rules: {
    "no-warning-comments": ["error", { decoration: ["*"], terms: ["xxx"] }],
  },
});
