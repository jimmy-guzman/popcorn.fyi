import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { FontaineTransform } from "fontaine";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { configDefaults } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    devtools(),
    FontaineTransform.vite({
      fallbacks: {
        "Departure Mono": ["Courier New"],
        "IBM Plex Sans Variable": ["Arial"],
      },
      resolvePath: (id) => new URL(`public${id}`, import.meta.url),
    }),
    tailwindcss(),
    tanstackStart(),
    nitro(),
    react(),
    babel({
      presets: [reactCompilerPreset()],
    }),
  ],
  test: {
    coverage: {
      reporter: ["text", "json"],
    },
    environment: "happy-dom",
    exclude: [
      ...configDefaults.exclude,
      "e2e/*",
      ".claude/worktrees/**",
      ".worktrees/**",
    ],
    globals: true,
    setupFiles: "./src/testing/setup.tsx",
  },
});
