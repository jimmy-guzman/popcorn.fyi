import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
  ...ultracite,
  ignorePatterns: [
    ...ultracite.ignorePatterns,
    "**/pnpm-lock.yaml",
    "CHANGELOG.md",
    "*.gen.*",
    "**/gen/**/index.ts",
    ".agents/**",
    ".claude/**",
  ],
  quoteProps: "consistent",
  sortTailwindcss: {
    ...ultracite.sortTailwindcss,
    stylesheet: "./src/styles/global.css",
  },
  trailingComma: "all",
});
