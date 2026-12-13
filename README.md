# Paradiso

A server-rendered React app for browsing movies from [TMDB](https://www.themoviedb.org). The UI is in Brazilian Portuguese (pt-BR).

## Features

- Search from the header, with suggestions as you type (press `/` to open it).
- Home: a carousel of films now playing in Brazil, then popular movies filtered by one or more genres and sorted by popularity, score or release date. Filter and sort live in the URL (`?genres=...&sort=...`), so a view can be shared or reloaded. "Mostrar mais filmes" loads the next page.
- Movie page: poster, age rating, release date and country, genres, runtime, user score, synopsis, director and writers, country and language, cast, videos played in a dialog, TMDB reviews, recommendations and a share button.
- Share images: each film and the home page have a 1200×630 Open Graph image, drawn on the server.
- Pages are rendered on the server and cached on Netlify's CDN.

## Stack

TanStack Start (SSR), TanStack Router, TanStack Query, React 19, Vite, TypeScript (strict), Zod and Tailwind CSS 4. Bun is the package manager, oxlint and oxfmt handle linting and formatting, Vitest and Playwright run the tests, and the app is deployed on Netlify.

## Getting started

Requirements: Node 24 and Bun (at least the version in [`netlify.toml`](netlify.toml)).

1. Create a TMDB **API Read Access Token** at https://www.themoviedb.org/settings/api. It is not the v3 API key.
2. Copy the example environment file and put the token in `TMDB_API_READ_TOKEN`. The token is read only on the server.

   ```sh
   cp .env.example .env.local
   ```

3. Install dependencies (this also installs the git hooks) and start the dev server:

   ```sh
   bun install
   bun run dev
   ```

4. Open the URL Vite prints.

## Scripts

Run them with `bun run <name>`.

| Script         | What it does                               |
| -------------- | ------------------------------------------ |
| `dev`          | Start the Vite dev server with SSR         |
| `build`        | Type-check and build the production bundle |
| `preview`      | Serve the production build locally         |
| `lint`         | Lint with oxlint                           |
| `lint:fix`     | Lint and apply automatic fixes             |
| `format`       | Format the code with oxfmt                 |
| `format:check` | Check formatting without writing changes   |
| `type-check`   | Type-check with `tsc --noEmit`             |
| `test`         | Run the unit tests with Vitest             |
| `test:e2e`     | Run the end-to-end tests with Playwright   |

## Tests

- **Unit:** `bun run test` runs Vitest. It never reaches the network. Use the script, not Bun's own test runner.
- **End-to-end:** `bun run test:e2e` runs Playwright against a fresh build and the real TMDB API, so it needs the token. Set `BASE_URL=<url>` to test a deployed site instead.

## Deploy

Netlify builds `main` using [`netlify.toml`](netlify.toml). Set `TMDB_API_READ_TOKEN` in the site's environment variables.

## Contributing

Conventions and architecture are described in [`AGENTS.md`](AGENTS.md). Commits follow [Conventional Commits](https://www.conventionalcommits.org).

## Attribution

This product uses the TMDB API but is not endorsed or certified by [TMDB](https://www.themoviedb.org).
