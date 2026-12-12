import type { KnipConfig } from "knip";

export default {
  ignoreDependencies: ["gitzy", "@iconify-json/simple-icons"],
  entry: ["src/integrations/**/gen/**/index.ts"],
  // Production mode leaves tests out, so it reports a module only a test imports. The test setup is the one such module that should stay.
  project: ["**/*.{ts,tsx,css}!", "!src/testing/**!"],
  ignore: ["**/*.gen.ts", "src/components/ui/**", ".agents/**"],
} satisfies KnipConfig;
