import { defineConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import landmines from "ultracite/oxlint/landmines";
import playwright from "ultracite/oxlint/playwright";
import react from "ultracite/oxlint/react";
import shadcn from "ultracite/oxlint/shadcn";
import tanstack from "ultracite/oxlint/tanstack";
import vitest from "ultracite/oxlint/vitest";

export default defineConfig({
  env: core.env,
  extends: [
    core,
    react,
    tanstack,
    vitest,
    playwright,
    antiSlop,
    shadcn,
    landmines,
  ],
  ignorePatterns: [
    ...core.ignorePatterns,
    "**/gen/**/index.ts",
    "**/components/ui/**",
    // The shadcn CLI generates this hook beside the sidebar component.
    "src/hooks/use-mobile.ts",
    ".agents/**",
    ".claude/**",
  ],
  jsPlugins: [...shadcn.jsPlugins, ...landmines.jsPlugins],
  options: { typeAware: true },
  overrides: [
    {
      files: ["src/components/icons/**"],
      rules: { "shadcn/no-raw-colors": "off" },
    },
  ],
  rules: {
    "landmines-style/no-comments": "off",
    // A catch that only stops a best-effort browser API (like a blocked localStorage) from throwing has nothing else to do.
    "no-empty": ["error", { allowEmptyCatch: true }],
    "no-warning-comments": ["error", { decoration: ["*"], terms: ["xxx"] }],
  },
});
