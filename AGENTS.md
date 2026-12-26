# AGENTS.md

A server-rendered React app for browsing TMDB movies. You can search movies from the header, browse a carousel of films now playing in Brazil, filter and sort popular movies and load more, and open a details page with cast, crew, videos, reviews and recommendations. Every page has an Open Graph share image. The UI text is in Brazilian Portuguese (pt-BR).

## Stack

- TanStack Start (SSR) with TanStack Router (file-based routes) and TanStack Query 5, on React 19 (`StrictMode` in `__root.tsx`) and Vite 8
- Runs on Node 24 in production (Netlify). Keep `NODE_VERSION` in `netlify.toml`, `node-version` in `.github/workflows/ci.yml` and the `@types/node` major in step.
- TypeScript 7 (strict). `tsc` is TS 7 (installed as `@typescript/native`); the `typescript` package is aliased to TS 6 only because some build tools still need the TS programmatic API, which TS 7 lacks. That alias (`@typescript/typescript6`) loads the TS 6 compiler from `@typescript/old`, pinned exactly in `devDependencies`; bump both together. Don't "upgrade" `@typescript/old` to 7.
- `target` and `lib` are `ES2023`, as in Vite's own React template, so `toSorted`, `toReversed`, `toSpliced`, `with` and `findLast` are fine. Vite adds no polyfills, so don't raise them past the browsers Vite 8 builds for (Chrome 111, Safari 16.4, Firefox 114).
- Zod 4 validates every API response and every server function input. Use `z.ZodType`, not the deprecated `z.ZodSchema`. Zod runs only on the server: client code (route loaders, `validateSearch`, components) must not call it; use plain functions such as `parseHomeSearch` and `isMovieId`. `vite.config.ts` marks `z` calls pure so unused schemas are dropped, and CI fails if `_zod` appears in `dist/client`.
- Tailwind CSS 4 is the only styling; there are no CSS modules or CSS-in-JS. Config is CSS-first in `src/index.css` (no `tailwind.config`): the design's colors, type sizes and easing are `@theme` tokens (`text-ink`, `text-card`, `ease-out-quint`, ...) and its repeated styles are `@utility` classes (`cap`, `mono`, `rail`, `display-title`). Use those before reaching for arbitrary values. oxfmt sorts class names.
- Conditional or composed class names go through `cn` (`import { clsx as cn } from "cn/lite"`), never a template literal; oxfmt sorts classes inside `cn(...)`. It only joins classes and drops falsy values; it doesn't resolve conflicts, so don't pass two classes for the same property and expect the later one to win (use a variant such as `max-lg:px-0` instead). The full `cn` from `"cn"` merges conflicts but adds ~10.6 KB gzipped to the main chunk.
- ui-sdk (`@ui-sdk/react` + `@ui-sdk/core`, Apache-2.0, in beta and pinned exactly) supplies accessible behavior for widgets that are hard to get right by hand: the header search uses its `Dialog`, `Command` and `useAsyncOptions`, and the home page's featured carousel uses its `Carousel`. Its parts are unstyled; style them with Tailwind and the `@theme` tokens through their `data-*` state attributes (`data-highlighted:bg-cream`). `src/index.css` imports `@ui-sdk/core/layer.css` above Tailwind; don't import `web.css`. Its docs ship in `node_modules/@ui-sdk/react/docs/` (start at `llms.txt`). Read the changelog before bumping the version.
- The only font is ABC Areal, self-hosted from `src/assets/fonts/abc-areal.woff2`; uppercase labels use its `MONO` axis through the `mono` and `cap` utilities. The share images use static TTF cuts of it in `src/assets/fonts/og/` (satori reads neither woff2 nor variable axes). When the woff2 changes, recut them with fontTools: `fonttools varLib.instancer src/assets/fonts/abc-areal.woff2 MONO=0 wght=400 slnt=0 DRKM=0 --static -o src/assets/fonts/og/abc-areal-regular.ttf`, then `wght=500` for `-medium` and `MONO=100 wght=400` for `-mono`.
- Share images (Open Graph, 1200×630 JPEG) are drawn on request by `src/utils/og-image.tsx`: satori turns the JSX in `src/components/og-cards.tsx` into SVG, `@resvg/resvg-js` (a native addon) renders its pixels, and `@jsquash/jpeg` (mozjpeg as WebAssembly) encodes them, because a PNG with a poster passes WhatsApp's 600 KB preview limit. The encoder's `.wasm` and the fonts are inlined with `?inline`, so nothing is read from disk at runtime; that is why `vite.config.ts` and `vitest.config.ts` list `**/*.wasm` in `assetsInclude`. The routes load this module with a dynamic `import()` so page renders never pay for it. The tags come from `src/utils/og-card.ts`, with absolute URLs from `siteOrigin()` (`src/utils/site-origin.ts`).
- No date library: format dates with `Intl.DateTimeFormat` (see `src/utils/format-date.ts`), with `timeZone: "UTC"` so server and browser render the same text.
- SVGs are imported as components through `vite-plugin-svgr` (`import Icon from "@/assets/icons/x.svg?react"`), or as URLs for `<img src>` with a plain import (`import url from "@/assets/icons/x.svg"`)
- Package manager: **bun** (`bun.lock`). Don't use npm or yarn. Keep `BUN_VERSION` in `netlify.toml` and `bun-version` in `.github/workflows/ci.yml` at or above the Bun that wrote `bun.lock`: an older Bun can't read it, silently re-resolves dependencies and breaks the TypeScript alias.
- Dependencies are pinned to exact versions; add new ones with `bun add --exact`.

## Commands

```sh
bun install          # also installs the lefthook git hooks
bun run dev          # Vite dev server with SSR (Netlify emulation, edge functions off)
bun run lint         # oxlint with @cloudflare/oxlint-config, type-aware, plus tanstack query exhaustive-deps
bun run lint:fix
bun run format       # oxfmt, writes changes
bun run format:check
bun run type-check   # tsc --noEmit (TS 7)
bun run test         # vitest unit tests (src/**/*.test.ts)
bun run test:e2e     # playwright against a fresh build + vite preview (needs the token); BASE_URL=<url> to test a deployment
bun run build        # type-check + vite build -> dist/client, dist/server
bun run preview      # serve the production build locally
```

Treat a change as done when `bun run format:check`, `bun run lint`, `bun run type-check`, `bun run test` and `bun run build` all pass. For changes that affect the UI or data loading, also run `bun run test:e2e`.

A lefthook pre-commit hook (`lefthook.yml`) formats and lints the staged files (re-staging fixes), then type-checks the project and runs the unit tests. To skip the big oxfmt reformat in `git blame`, run `git config blame.ignoreRevsFile .git-blame-ignore-revs` once.

## Environment

Put `TMDB_API_READ_TOKEN` in `.env.local` (gitignored); `.env.example` shows the format. The value is a TMDB **API Read Access Token**, sent as `Authorization: Bearer`, not the v3 API key. It is read only on the server (`process.env` inside `src/utils/http.ts`). Never give it a `VITE_` prefix, which would ship it to the browser, and never commit it. The token lives in three places: `.env.local`, the Netlify site's environment variables and the GitHub repository secret; when rotating it, update all three.

## Deploy

Netlify builds from `main` using `netlify.toml` (`bun run build`, publish `dist/client`, `NODE_VERSION`, `BUN_VERSION`); values there override the Netlify UI. Pages render in a Netlify function via `@netlify/vite-plugin-tanstack-start`. `TMDB_API_READ_TOKEN` must be set in the Netlify site's environment variables. TMDB failures (HTTP errors, network errors, requests over the 8-second timeout, and responses that don't match their Zod schema) are logged as `TMDB request failed: ...` in the function logs; TMDB's 404 is not logged.

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs on pushes and PRs to `main`, with Node 24 and Bun 1.4.4. It runs the format check, lint, type-check, unit tests and build, then the end-to-end tests. The end-to-end tests need the `TMDB_API_READ_TOKEN` repository secret and are skipped (with a notice) without it, for example on fork PRs. A failed end-to-end run uploads the `playwright-report` artifact.

## Layout

```
src/
  router.tsx            getRouter(): QueryClient per request + SSR query integration
  routeTree.gen.ts      generated by the router plugin on dev/build; committed, don't edit
  routes/
    __root.tsx          HTML shell, <head> defaults, Header, not-found screen
    index.tsx           "/": genre filter + movie grid
    $movieId.tsx        "/$movieId": movie details
    og/                 share images: film/{$movieId}[.]jpg.ts and home[.]jpg.ts (server routes, JPEG)
  components/           presentational components; error-screen.tsx is the shared error page
  services/             Zod schemas + TMDB calls as server functions (createServerFn)
  utils/http.ts         get(schema, path, query): server-only fetch + Bearer auth + zod parse
  utils/movie-details.ts toMovieDetails(): the movie page's data, built on the server
  testing/              unit test helpers only (stubTmdb, movieReq fixture)
  utils/*.ts            pure helpers, each with a *.test.ts beside it (site-origin.ts, a request/window wrapper, has none)
  assets/icons/         SVGs
.github/workflows/ci.yml  GitHub Actions: checks, unit tests, build, end-to-end tests (see CI)
netlify.toml            Netlify build and runtime settings (see Deploy)
oxlint.config.ts        lint config extending @cloudflare/oxlint-config
vitest.config.ts        unit test config (standalone, node environment, TZ pinned to America/Sao_Paulo)
e2e/                    playwright end-to-end tests (real TMDB, structural checks); fixtures.ts is their shared test and helpers
playwright.config.ts    playwright config (chromium; builds and previews locally unless BASE_URL is set)
```

## How to add things

- **New TMDB endpoint:** in `src/services/*-services.ts`, define a Zod response schema and export a `createServerFn({ method: "GET" })` whose handler calls `get(schema, path, query)`. Validate any input with `.validator(zodSchema)`; callers pass it as `fn({ data })`. Pass `language: "pt-BR"` in the query, as the existing calls do. Derive types with `z.infer`; don't hand-write response types. Give the resource a cache policy next to the server function, `cachePolicy({ hours, isCacheable })` from `@/utils/cache-policy` (see GLOSSARY.md), and end the handler with `return respond(policy, data)` from `@/utils/respond`, after every check that can still throw: it sets the CDN header when the browser fetched the response and the policy allows caching, and does nothing during server rendering. To reuse the response across requests while the function is warm, create a `createServerCache(policy, maxEntries)` from `@/utils/server-cache` next to the policy and wrap the handler's load in it (keyed by everything the load depends on); it keeps entries for at most 10 minutes and never keeps failures or uncacheable data. Don't use it for keys users type freely, such as search text. When a partial failure leaves data worth showing but not caching, say so in the data (like `complete` in `MovieDetails`) and test it in `isCacheable`.
- **Server-only code:** `src/utils/http.ts` imports `@tanstack/react-start/server-only`, so importing it from client code fails the build. Call TMDB only through server functions, and add that import to any new module that must never reach the browser.
- **Data for a route:** export an `xQueryOptions(...)` helper from the services file, beside its server function and cache policy, with a `queryKey` that includes every variable the `queryFn` uses (oxlint enforces this) and `staleTime: policy.staleTime`. The route's `headers` return `pageCacheHeaders(loaderData && [policy.entry(...), ...])` with one entry per query it loads, so the page is cached for the shortest window and not at all when any of its data can't be cached. Prefetch it in the route's `loader` with `context.queryClient.ensureQueryData(...)` and read it in the component with `useSuspenseQuery`, so the page is rendered on the server. Use `useQuery` only for data that changes with client state (like the genre filter). When a page needs only part of a TMDB response, shape it inside the server function with a pure `toX` function in `src/utils/` (see `toMovieDetails`), so only the page's data reaches the browser and the HTML.
- **Page title and meta:** set them in the route's `head()`; `loaderData` is available there but is `undefined` when the loader fails, so return `{}` then and let the root's default title apply (`src/utils/default-title.ts` names failed and missing pages).
- **Page heading and focus:** render each page's one `<h1>` with `PageTitle`, which takes focus when the page opens inside the app so screen readers announce it, and put `id={contentId} tabIndex={-1}` on the element the skip link jumps to.
- **Errors and loading:** use the route's `errorComponent` / `pendingComponent`. `ErrorScreen` is the shared error page. The router waits 1s before showing a `pendingComponent` unless the route sets `pendingMs` (the movie page uses `pendingMs: 0`).
- **Images:** build URLs with `@/utils/tmdb-image`, the only module that knows TMDB's image host: spread `posterImage(path, "card" | "hero")` onto a poster `<img>` for its `src`, `srcSet` and `sizes`, and use `tmdbImageUrl(size, path)` for any other image. `poster_path` and `profile_path` can be null, so handle that case: a missing poster becomes the black "Sem pôster no TMDB" title card (see `MovieCard` and the poster in `routes/$movieId.tsx`), a missing profile shows the `default.svg` placeholder.
- **Testable logic:** put pure functions in `src/utils/<name>.ts` with a `<name>.test.ts` beside it; keep components and route files free of logic worth testing.
- **Routes:** add a file under `src/routes/` (`$param` for path params); the route tree regenerates on `bun run dev` or `bun run build`.

## Tests

- **Unit tests** use Vitest (`bun run test`; never `bun test`, which is Bun's own runner). They run in a Node environment from the standalone `vitest.config.ts`, with no DOM and no component tests. Logic worth testing lives in `src/utils/` (see "How to add things").
- Server modules import fine under plain Vitest: `@tanstack/react-start/server-only` is an empty module and `createServerFn` runs without the Start compiler, so no Start plugin is needed in the Vitest config.
- Never reach the network from a unit test. For code that calls TMDB through `get`, use `stubTmdb(routes)` from `src/testing/stub-tmdb.ts` (token, quiet console, `fetch` answered by path; a path with no route fails the test); `src/utils/http.test.ts` stubs `fetch` itself. `vitest.config.ts` undoes every `vi.stubEnv`, `vi.stubGlobal` and `vi.spyOn` after each test, so tests need no `afterEach` for them.
- Build a TMDB movie with `movieReq(overrides)` from `src/testing/movie-req.ts`, the one fixture for `movieReqSchema`; update it when the schema changes. `src/testing/` holds only test helpers.
- Test a rule beside the module that owns it; a test of a function that composes others (like `toMovieDetails`) checks its own rules and one wiring case, not the rules of what it calls.
- `TZ` is pinned to `America/Sao_Paulo` in tests, so a date formatted without `timeZone: "UTC"` fails instead of passing on a UTC machine.
- The lint preset (`@nkzw/no-instanceof`) rejects checks like `error instanceof z.ZodError`; assert error types with `await expect(promise).rejects.toBeInstanceOf(z.ZodError)`.
- **End-to-end tests** (`e2e/*.spec.ts`, Playwright, Chromium) hit the real TMDB API, so assert structure (counts, presence, whether the whole grid changed), never which movie appears. The only fixed content is `/550`: title "Clube da Luta" (1999), director "David Fincher", country and language "Estados Unidos · Inglês", a YouTube trailer, and that searching "clube da luta" finds it. Import `test` and `expect` from `e2e/fixtures.ts`, not `@playwright/test`: its auto fixture fails any test with a hydration error in the console. It also holds the shared helpers (`isServerFn`, `holdServerFns`, `failServerFns`, `recordRequests`, `movieCards`, `waitForMovieGrid`, the carousel locators, `openDelay`).
- Locally, `bun run test:e2e` builds and previews the app and needs the token in `.env.local`; in CI the build step runs first and Playwright only previews.
- Fix bugs test-first: write a test that fails for the bug, then the fix.

## Code style

oxfmt owns formatting with its defaults (semicolons, double quotes, trailing commas); don't format by hand, run `bun run format`. Configs: `.oxfmtrc.json`, `oxlint.config.ts`.

Lint rules come from the shared `@cloudflare/oxlint-config` preset (extended in `oxlint.config.ts`, which needs Node 22.18+). Linting is type-aware through `tsrs` (a Rust port of TS 7.1), so `tsconfig.json` must stay TS 7-compatible (no `baseUrl`, `moduleResolution: "bundler"`). Every preset rule is on; `no-console` is off only in `src/utils/http.ts`, which logs TMDB failures on purpose. Prefer fixing code over turning a rule off; if a rule must go off, scope it to the files that need it and explain why in the commit message.

- Don't add code comments; names and structure should explain the code
- File names in kebab-case, components in PascalCase; route files follow the router's naming (`__root.tsx`, `$movieId.tsx`)
- Named exports only (route files export `Route`); `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `oxlint.config.ts` and `?react` SVG imports are the only default exports
- Import with the `@/` alias (`@/components/...`), not long relative paths; use `import type` for type-only imports
- Use `type` for props (`type XProps = {...}`) and `Array<T>` for array types
- User-facing strings in pt-BR

## Commits

Use Conventional Commits with an optional scope, e.g. `feat(genre-item): ...`, `fix: ...`.
