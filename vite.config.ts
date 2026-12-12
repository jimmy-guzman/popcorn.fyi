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
  define: {
    // BotID's browser script and checks are served only on Vercel. Elsewhere the script fails to load and every protected request with it, so builds made outside Vercel, such as the one e2e runs, leave BotID off.
    __BOTID_ENABLED__: JSON.stringify(process.env.VERCEL === "1"),
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    devtools(),
    FontaineTransform.vite({
      fallbacks: {
        "Geist Variable": ["Arial"],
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
