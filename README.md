# 🍿 popcorn.fyi

> A fast and fun way to explore and discover your favorite movies and TV shows, powered by [TMDB](https://developer.themoviedb.org) and [Wikidata](https://www.wikidata.org/).
>
> **[🌐 Try it live](https://popcorn.fyi)**

## 🏆 Features

- Discover movies and TV shows by genre, studio, provider, region, and release date
- Browse what's Trending, Popular, or Top Rated across film, TV, and people
- Dive into rich detail pages with overviews, trailers, cast, and more
- Peek at a title's backdrop, overview, and details without leaving the grid
- Explore similar titles and see where to watch them
- Find people, explore their credits, and browse their photos
- Land on a trending hero with cover art and one-click genre jumps, with more trending titles below
- Share pages or jump to Wikipedia or IMDb with one click

## 🎥 Demo

<p align="center">
  <img src="./assets/discover-movies.png" alt="Discover Movies Page" width="700"/>
</p>

## 🛠 Tech stack

### **Frontend**

- **Framework:** [React](https://react.dev) + [TanStack Start](https://tanstack.com/router/latest/docs/framework/react/start/overview)
- **Styling:** [Tailwind CSS](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com)
- **Data Layer:** [TanStack Query](https://tanstack.com/query/latest) + [hey-api](https://heyapi.dev) OpenAPI clients
- **Testing:** [Vitest](https://vitest.dev), [React Testing Library](https://testing-library.com) and [Playwright](https://playwright.dev)

### **Backend**

- **APIs:** [TMDB](https://developer.themoviedb.org/reference/intro/getting-started), [Wikidata](https://www.wikidata.org/w/api.php)

### **Dev & infra**

- **Build System:** [Turborepo](https://turbo.build/repo) (single-package workspace)
- **Package Manager:** [pnpm](https://pnpm.io)
- **Type Checking:** [TypeScript](https://www.typescriptlang.org)
- **Lint & Format:** [Oxlint and oxfmt](https://oxc.rs) with [Ultracite](https://www.ultracite.ai)
- **Deployment:** [Vercel](https://vercel.com)
- **Coverage:** [Codecov](https://about.codecov.io)

## ⚡ Getting started

Make sure you have [pnpm](https://pnpm.io) installed, then run:

```bash
pnpm install
pnpm --filter web exec playwright install
cp .env.example .env
pnpm dev
```

### 🔐 Environment variables

| Variable         | Description                                             |
| ---------------- | ------------------------------------------------------- |
| `TMDB_API_TOKEN` | [TMDB API Key](https://www.themoviedb.org/settings/api) |

## 💪 Contributing

Found a bug or have an idea? Open an issue or submit a PR. Contributions are welcome!

## 🙌 Acknowledgements

Big thanks to [@oktay](https://github.com/oktay). This project was inspired by their [movies](https://github.com/oktay/movies) app.
