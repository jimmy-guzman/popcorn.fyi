# Contributing

You need:

- Node, which `.nvmrc` pins
- [pnpm](https://pnpm.io), at the version `packageManager` pins in `package.json`. Node 26 no longer ships Corepack, so install it with `npm install --global corepack` or install pnpm directly.
- a [TMDB API read access token](https://www.themoviedb.org/settings/api)
- an [MDBList API key](https://api.mdblist.com/docs/authentication/) for IMDb, Rotten Tomatoes and Metacritic ratings
- an [OpenRouter API key](https://openrouter.ai/settings/keys) for the chat endpoint, with a credit limit set on the key

Then:

```bash
pnpm install
cp .env.example .env   # set TMDB_API_TOKEN, MDBLIST_API_KEY and OPENROUTER_API_KEY
pnpm exec playwright install --no-shell chromium
pnpm dev
```

| Script | Description |
| --- | --- |
| `pnpm dev` | run the dev server |
| `pnpm build` | production build |
| `pnpm preview` | serve the production build |
| `pnpm check` | format, knip, lint, types, coverage and build (what CI runs) |
| `pnpm test` | run tests (Vitest, watches) |
| `pnpm coverage` | tests with coverage |
| `pnpm e2e` | Playwright against the production build |
| `pnpm e2e:ui` | Playwright in UI mode |
| `pnpm typecheck` | type check |
| `pnpm lint` | lint (`pnpm lint:fix` to fix) |
| `pnpm fmt` | format check (`pnpm fmt:fix` to fix) |
| `pnpm fix` | lint and format, auto-fixing |
| `pnpm knip` | unused code and dependencies |
| `pnpm openapi-ts` | regenerate the TMDB, Wikidata, and MDBList clients |
| `pnpm deps:up` | update dependencies interactively |

`pnpm e2e` serves the build, so run `pnpm build` first. Setup installs only Chromium, so run `pnpm e2e --project=chromium`, as CI does. Outside CI, Playwright reuses any server already on port 3000, such as `pnpm dev`, so stop it first.

## OpenAPI clients

`pnpm openapi-ts` fetches the TMDB, Wikidata, and MDBList specs named in `openapi-ts.config.ts` and rewrites `src/integrations/*/gen/`. Run `pnpm check` afterwards, since a spec change can break the callers in `src/data/`.

## Theme and fonts

The theme is shadcn preset `b2fA`: the nova style, neutral colors, and Geist. `--radius` in `src/styles/global.css` is set by hand to `0.375rem`. Re-applying the preset with `pnpm dlx shadcn@latest apply b2fA --only theme,font` overwrites it, so restore it from git afterwards.

[fontaine](https://github.com/made-in-common/fontaine) in `vite.config.ts` generates metric-matched fallbacks. When adding a font, add it to the plugin's `fallbacks` and put `"<Font> fallback"` right after it in the `--font-*` variable.

## Lint presets

Keep `@interfere/landmines` on 0.1.x until Ultracite's preset supports its newer exports.

`AGENTS.md` maps the project docs and the rules for changing them.
