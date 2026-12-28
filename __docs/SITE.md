# Krampus Application

End-to-end documentation for the Krampus SvelteKit app in `src/`. The site is the personal developer portfolio; it currently ships a full-viewport 3D placeholder on `/`. The replacement Home and 404 are designed in [DESIGN.md](./DESIGN.md) and not yet implemented.

---

## Related Systems

| Relationship | System | Mechanism | Notes / doc |
|--------------|--------|-----------|-------------|
| `shared` | Root layout | `src/routes/+layout.svelte` | Icons, SEO/social meta, locked `100dvh` shell, Tailwind via `layout.css` |
| `sibling` | Home placeholder | `/` | Frame, ocean background, wordmark, tests. [HOME.md](./HOME.md) |
| `upstream` | Design | `design/` | Real `/` and 404 artboards. Not implemented yet. [DESIGN.md](./DESIGN.md) |
| `consumes` | Vite / SvelteKit | `vite.config.ts` | Dev server, build, adapter-static, forced runes |
| `consumes` | GitHub Pages | `.github/workflows/pages.yml` | Static host at `https://krampus-nuggets.github.io/krampus/` |
| `consumes` | Three.js | `three` in `package.json` | Used only by the home wordmark; see [HOME.md](./HOME.md) |
| `must-not-affect` | Future scrolling pages | `layout.css` overflow lock | `html, body` are `overflow: hidden` until the placeholder is replaced |

Repo layout is [BASE.md](./BASE.md).

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Data Flow](#data-flow)
4. [Directory Structure](#directory-structure)
5. [Implementation Modules](#implementation-modules)
6. [Routing](#routing)
7. [Cross-Cutting Concerns](#cross-cutting-concerns)
8. [Resource Bindings and Environment Variables](#resource-bindings-and-environment-variables)
9. [Deployment](#deployment)
10. [External Dependencies](#external-dependencies)
11. [Extension Points](#extension-points)
12. [Known Limitations and TODOs](#known-limitations-and-todos)
13. [Glossary](#glossary)

---

## Overview

### Actors

| Actor | Type | Role |
|-------|------|------|
| Visitor | human | Opens `/` in a browser |
| Author | human | Runs Yarn scripts, edits `src/` and `__docs` |
| Vite + SvelteKit | system | Dev server, SSR/CSR, routing, build |
| Three.js | system | Client-only extruded wordmark on `/` |
| Vitest | system | Unit (`server`) and component (`client`) tests |
| Playwright | system | E2e tests against `yarn build && yarn preview` on port 4173 |
| GitHub Actions | system | Typecheck, test, static build, and Pages deploy |
| GitHub Pages | system | Serves the prerendered `build/` tree |

### End-to-end narrative

A visitor hits the origin. SvelteKit renders `src/routes/+layout.svelte`, which injects favicon and webmanifest links, site-wide SEO and social meta from `#lib/meta.js`, imports Tailwind via `layout.css`, and wraps the page in a black non-scrolling shell. `/` is the placeholder home documented in [HOME.md](./HOME.md): inset frame, 3px white border, pixelated black ocean, spinning “krampus.” wordmark. There are no other public routes.

### In scope / out of scope

| In scope | Out of scope |
|----------|----------------|
| Root layout, `layout.css`, `app.html`, shared `#lib` assets | Wordmark geometry, spin, fit math, and the ocean background — [HOME.md](./HOME.md) |
| Vite, Vitest, and Playwright config that run the app | Future portfolio windows on `/` (not extra routes) — [DESIGN.md](./DESIGN.md) |
| GitHub Pages static deploy (`adapter-static`, `.github/workflows/pages.yml`) | Inventing a monorepo or `packages/` tree — see [BASE.md](./BASE.md) |

### Technology stack

| Layer | Technology | Version / notes |
|-------|-----------|-----------------|
| UI | Svelte | `^5.57.3`, runes forced for project files |
| Routing | SvelteKit | `^3.2.0` |
| Bundler | Vite | `^8.3.8` with `@sveltejs/vite-plugin-svelte` |
| Styling | Tailwind CSS | `^4.3.5` plus `@tailwindcss/typography`; placeholder uses scoped CSS |
| 3D | `three` | `^0.188.0`; types `@types/three` `^0.188.0` |
| Images | `@sveltejs/enhanced-img` | `^1.0.1`; imported images use `<enhanced:img>` |
| Types | TypeScript | `^6.0.3`, `strict`; `@types/node` for Vite and Playwright config |
| Unit / component tests | Vitest | `^5.1.0`, `@vitest/browser-playwright`, `vitest-browser-svelte` |
| E2e tests | Playwright | `^1.65.1` (`@playwright/test` and `playwright`) |
| Deploy | `@sveltejs/adapter-static` | `^4.0.2`; GitHub Pages project site |
| CI | GitHub Actions | `.github/workflows/pages.yml` |
| Package manager | Yarn | `packageManager` `yarn@4.18.1` |

### Key constraints

- `__docs` is the source of truth. Do not add comments in source when developing.
- New work needs colocated unit, component, and e2e tests. See `.cursor/rules/test.mdc`.
- Svelte 5 runes are forced in `vite.config.ts` for files outside `node_modules`.
- Shared layout changes apply to every route. The placeholder locks `html, body` to a non-scrolling black viewport.
- `temp/` is not part of the project. Do not cite it.

---

## Architecture

```
Visitor
    |
    | GET /
    |
    v
src/app.html
    |
    | viewport-fit=cover
    | %sveltekit.head% / %sveltekit.body%
    |
    v
src/routes/+layout.svelte
    |
    | layout.css (Tailwind + 100dvh overflow lock)
    | #lib/meta.js + static/ icons in svelte:head
    | [data-shell]
    | {@render children()}
    |
    `-- /  --> src/routes/+page.svelte
               title krampus. + placeholder home  (HOME.md)
```

### HTML shell (`src/app.html`)

Document template. `lang="en"`, viewport meta with `viewport-fit=cover` (safe-area padding on `/`), `data-sveltekit-preload-data="hover"` on `body`, and a `display: contents` wrapper around `%sveltekit.body%`.

### Root layout (`src/routes/+layout.svelte`)

Wraps every page. Writes icon links, description, theme-color, Open Graph, Twitter, canonical, and JSON-LD `WebSite` in `<svelte:head>`, then renders children inside `[data-shell]` (`100dvh`, overflow hidden, black).

### Home (`/`)

Placeholder documented in [HOME.md](./HOME.md). No load function.

### Shared library (`src/lib`)

`#lib` maps to `src/lib` via `package.json` `imports`. The barrel `src/lib/index.ts` is empty. Site identity lives in `src/lib/meta.ts` (imported as `#lib/meta.js`). The reduced-motion and tab-visibility gate lives in `src/lib/motion.ts` (`#lib/motion.js`). Favicons and `site.webmanifest` live in `static/`. The Helvetiker typeface for the home wordmark stays in `#lib/assets`.

---

## Data Flow

### 1. Request

1. Visitor requests `/`. File: SvelteKit router over `src/routes`.
2. `src/app.html` is the document shell.
3. `src/routes/+layout.svelte` runs for every match:
   - Imports `./layout.css`
   - Imports `#lib/meta.js`, `asset()` from `$app/paths`, and `page` from `$app/state`
   - Receives `children` via `$props()` (`LayoutProps` from `./$types`)

### 2. Render

4. Layout writes icon `<link>`s (`asset()` against `static/`), description, theme-color, color-scheme, Open Graph, Twitter, canonical, and JSON-LD in `<svelte:head>`. `canonicalUrl()` / `absoluteUrl()` use the request origin when `page.url` is `http:` or `https:`.
5. Layout renders `[data-shell]` then `{@render children()}`.
6. `/` writes `<title>` from `SITE_TITLE` and follows the home flow in [HOME.md](./HOME.md) (frame, heading, client-only WebGL2 ocean and Three.js wordmark).

### 3. Tests

7. Vitest `server` runs `src/lib/meta.spec.ts`, `src/lib/motion.spec.ts`, `src/routes/+layout.spec.ts`, `src/routes/ocean/grid.spec.ts`, and `src/routes/wordmark/fit.spec.ts`.
8. Vitest `client` renders `+layout.svelte`, `+page.svelte`, `Ocean.svelte`, and `Wordmark.svelte`.
9. Playwright e2e builds the app with `ORIGIN=http://localhost:4173`, previews on port 4173, asserts `/` at four viewports, checks that the ocean moves and holds still with reduced motion, and checks head tags plus `static/` icon URLs. Details in [HOME.md](./HOME.md).

### 4. Result

10. The visitor sees a black, non-scrolling frame with a spinning “krampus.” wordmark over a drifting pixel ocean.

---

## Directory Structure

### Routes

```
src/routes/
  +layout.ts                             # prerender true, trailingSlash always
  +layout.spec.ts                        # unit: prerender and trailingSlash
  +layout.svelte                         # root layout: icons, SEO meta, viewport shell
  +layout.svelte.spec.ts                 # component test
  layout.css                             # Tailwind + html/body lock
  +page.svelte                           # placeholder home
  +page.svelte.spec.ts                   # component test
  page.svelte.e2e.ts                     # Playwright e2e
  ocean/                                 # route-local WebGL2 ocean background (HOME.md)
  wordmark/                              # route-local 3D wordmark (HOME.md)
```

### Library

```
src/lib/
  index.ts                               # #lib barrel (empty)
  meta.ts                                # SITE_* strings, canonicalUrl, websiteJsonLd
  meta.spec.ts                           # unit tests for meta helpers
  motion.ts                              # shouldAnimate (reduced motion, hidden tab)
  motion.spec.ts                         # unit test for shouldAnimate
  assets/
    helvetiker_regular.typeface.json     # home wordmark font
```

### App shell and config

```
src/app.html                             # HTML template (viewport-fit=cover)
src/app.d.ts                             # App namespace stubs
static/
  robots.txt                             # allow crawling
  favicon.ico                            # legacy shortcut icon
  favicon.svg                            # SVG favicon (raster-in-SVG)
  favicon-96x96.png                      # PNG favicon
  apple-touch-icon.png                   # 180x180 Apple touch icon
  web-app-manifest-192x192.png           # PWA / OG icon
  web-app-manifest-512x512.png           # PWA / og:image
  site.webmanifest                       # name, relative start_url, any + maskable icons
vite.config.ts                           # plugins, adapter-static, BASE_PATH/ORIGIN, runes, Vitest
playwright.config.ts                     # webServer on 4173 with ORIGIN, *.e2e.{ts,js}
package.json                             # Yarn scripts, #lib imports, three
tsconfig.json                            # extends $app/tsconfig, strict
.github/workflows/pages.yml              # check, test, e2e, build, Pages deploy
```

### Modified Existing Files

Bootstrap welcome, `DemoLinks`, `/demo/playwright`, and `src/lib/vitest-examples` were removed when the placeholder home landed.

### Related Files Outside This Tree

| File / system | Role |
|---------------|------|
| [BASE.md](./BASE.md) | Repo layout and where new code belongs |
| [HOME.md](./HOME.md) | Placeholder `/` page, ocean background, and Three.js wordmark |
| [DESIGN.md](./DESIGN.md) | OpenPencil board/fig for the real `/` and 404 |
| `.cursor/rules/test.mdc` | Required test layers and file names |
| `.cursor/rules/design.mdc` | Visual changes start in `design/` |
| `.cursor/mcp.json` | MCP servers (open-pencil) |
| `.github/workflows/pages.yml` | CI gate and GitHub Pages deploy |

---

## Implementation Modules

Home page modules (`Ocean`, `createOcean`, `grid.ts`, `Wordmark`, `createWordmark`, `fit.ts`) and `src/lib/motion.ts` are documented in [HOME.md](./HOME.md).

### Root layout options (`src/routes/+layout.ts`)

Exports `prerender = true` and `trailingSlash = 'always'` for the whole tree. GitHub Pages serves `about/index.html` for `/about/`, not `about.html`. Covered by `src/routes/+layout.spec.ts`.

### Root layout (`src/routes/+layout.svelte`)

1. Import `layout.css`, `asset` from `$app/paths`, `page` from `$app/state`, `#lib/meta.js`, `LayoutProps`
2. `let { children }: LayoutProps = $props()`
3. `$derived` `canonicalUrl(page.url)`, `absoluteUrl(page.url, asset('web-app-manifest-512x512.png'))`, and `JSON.stringify(websiteJsonLd(page.url))`
4. `<svelte:head>`: description, theme-color, color-scheme, apple-mobile-web-app-title; PNG / SVG / ICO / apple-touch / manifest links via `asset()`; canonical; Open Graph; Twitter `summary`; JSON-LD via `<svelte:element this={'script'} type="application/ld+json">`
5. `[data-shell]` wrapping `{@render children()}`

`asset()` takes unhashed `static/` filenames without a leading slash (`favicon.svg`, not `/favicon.svg`) because SvelteKit’s `AssetPath` type is that union. Using it for `og:image` keeps the GitHub Pages `/krampus` base in the absolute social URL.

### Site identity (`src/lib/meta.ts`)

Imported as `#lib/meta.js`. Constants: `SITE_NAME` (`Krampus`), `SITE_TITLE` (`krampus.`), `SITE_DESCRIPTION` (`You. In the bag.`), `THEME_COLOR` (`#000000`). Helpers: `canonicalUrl()`, `absoluteUrl()`, `websiteJsonLd()`. `canonicalUrl()` and `absoluteUrl()` emit origin-absolute URLs only for `http:` / `https:` `SiteUrl`s (SvelteKit’s client placeholder URL is `a:`). `absoluteUrl()` resolves the second argument against origin + pathname so a relative `asset()` result keeps the Pages base. Isolated layout component tests therefore see pathname fallbacks; e2e against preview (with `ORIGIN=http://localhost:4173`) sees real origins.

### `#lib` barrel (`src/lib/index.ts`)

Empty placeholder. Shared public exports should be added here (or imported via `#lib/{path}.js`) when portfolio modules exist. Meta is imported as `#lib/meta.js`, not through the barrel. The typeface is imported as `#lib/assets/helvetiker_regular.typeface.json`.

---

## Routing

Routing style: file-based SvelteKit
Entry: `/`
Defined in: `src/routes`

### Route flow

```
[/]
    |
    v
+layout.svelte (icons, SEO meta, Tailwind, locked shell)
    |
    `-- / --------------------> +page.svelte
```

### Route table

| Path | File | Load / actions | Purpose |
|------|------|----------------|---------|
| `/` | `src/routes/+page.svelte` | — | Placeholder home ([HOME.md](./HOME.md)) |

### Page data contract

No `+page.ts` or `+page.server.ts`. Pages take no `data`.

---

## Cross-Cutting Concerns

File: `src/routes/+layout.svelte` and `src/routes/layout.css`

1. `layout.css` imports Tailwind and registers `@tailwindcss/typography`. It also sets `html, body` to `100dvh`, `overflow: hidden`, `overscroll-behavior: none`, and a black background so the placeholder cannot scroll.
2. `[data-shell]` repeats the `100dvh` / overflow lock so the `display: contents` wrapper in `app.html` still fills the viewport.
3. The layout owns site-wide head tags. Icon hrefs use `asset()` against `static/` (`favicon.ico`, `favicon.svg`, `favicon-96x96.png`, `apple-touch-icon.png`, `site.webmanifest`). Copy and URL helpers come from `#lib/meta.js`. Canonical and `og:url` are origin + pathname (no query). `og:image` / Twitter image are `absoluteUrl(page.url, asset('web-app-manifest-512x512.png'))`. Twitter card is `summary`. JSON-LD is a `WebSite` node (`name`, `url`, `description`).
4. `static/site.webmanifest` sets `name` / `short_name` `Krampus`, `start_url` `./`, `theme_color` / `background_color` `#000000`, and 192/512 icons with relative `src` filenames and both `any` and `maskable` purposes. Relative paths keep the manifest valid under `/krampus`.
5. `/` still sets `<title>` from `SITE_TITLE` so the tab title matches the wordmark. See [HOME.md](./HOME.md).
6. `viewport-fit=cover` in `src/app.html` lets the home frame pad with `env(safe-area-inset-*)`.

Re-enable scrolling: change `layout.css` and `[data-shell]` when the first scrolling page lands, and update this document.

---

## Resource Bindings and Environment Variables

Build-time only. Not `$env` modules. Read in `vite.config.ts` as `process.env.BASE_PATH` and `process.env.ORIGIN`.

| Type | Variable | Source |
|------|----------|--------|
| `private` | `BASE_PATH` | Pages **Build** job: `actions/configure-pages` `base_path` (`/krampus`). Empty during `vite dev` and local / e2e builds |
| `private` | `ORIGIN` | Pages **Build** job: `actions/configure-pages` `origin` (`https://krampus-nuggets.github.io`). Playwright webServer sets `http://localhost:4173` so prerendered canonical tags match the preview origin |

Unset `ORIGIN` leaves SvelteKit’s prerender origin (`http://sveltekit-prerender`). Check / test / e2e CI jobs do not set `BASE_PATH`, so those suites still hit `/`.

---

## Deployment

Adapter: `@sveltejs/adapter-static`
Host: GitHub Pages (`https://krampus-nuggets.github.io/krampus/`)
Defined in: `vite.config.ts` (`adapter({ fallback: '404.html' })`, `paths.base` / `paths.origin`) and `.github/workflows/pages.yml`

| Surface | How it is produced | Notes |
|---------|--------------------|-------|
| Development | `yarn dev` | `paths.base` is empty (`vite dev`) |
| Production build | `yarn build` | Writes `build/`. Local / e2e omit `BASE_PATH` |
| GitHub Pages build | workflow **Build** job | `BASE_PATH` and `ORIGIN` from `actions/configure-pages@v6` |
| Preview | `yarn preview` | Local production preview |
| E2e | `yarn test:e2e` | `playwright.config.ts` runs `yarn build && yarn preview` on port 4173 with `ORIGIN=http://localhost:4173` |

Workflow file: `.github/workflows/pages.yml`.

Triggers: `pull_request` targeting `main`, and `push` to `main`. A `gate` job runs only for a same-repo PR whose head is `dev`, or a push to `main`. Fork PRs and other branches are skipped.

```
gate
  |
  |-- check   yarn check
  |-- test    yarn test:unit --run (Playwright Chromium for Vitest browser)
  |-- e2e     yarn playwright test
  |
  v
build     yarn build with BASE_PATH + ORIGIN; upload-pages-artifact
  |
  v
deploy    actions/deploy-pages@v5, only on push to main
```

`check`, `test`, and `e2e` run in parallel after `gate`. `build` needs all three. `deploy` needs `build` and `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`. Workflow permissions are `contents: read`; `build` also has `pages: write` to upload the artifact; `deploy` has `pages: write` and `id-token: write`.

GitHub-hosted runners ship Yarn 1 at `/usr/local/bin/yarn`. `actions/setup-node` `cache: yarn` runs that binary before Corepack can switch the job to Yarn 4 (`packageManager` in `package.json`), so the workflow installs Node first, then `corepack enable && corepack prepare yarn@4.18.1 --activate`, then caches `yarn config get cacheFolder` with `actions/cache@v4`.

---

## External Dependencies

### GitHub Pages (github.com)

Repo: `krampus-nuggets/krampus`. Project site URL: `https://krampus-nuggets.github.io/krampus/`.

- Settings → Pages → Source: GitHub Actions
- Environment `github-pages`: first deploy may need a repo admin to approve the environment
- Protect `main` so it only receives the `dev` PR (the workflow skips every other PR, but branch rules are what stop a direct push)
- Required status checks on `main`: `check`, `test`, `e2e`, `build`. Do not require `deploy`; that job is skipped on PRs

Without Pages source set to GitHub Actions, `deploy-pages` has nothing to publish to.

---

## Extension Points

This application is a single SvelteKit tree. It is meant to absorb new pages under `src/routes`, shared UI under `src/lib`, and docs under `__docs`. The shared layout is the hard part: anything added to `+layout.svelte` or `layout.css` runs on every route. The current overflow lock will fight a scrolling page.

### Contracts to honour

| Kind | Values / pattern | Where enforced |
|------|------------------|----------------|
| route | `/` | `src/routes` |
| `#lib` | `#lib`, `#lib/*` | `package.json` `imports` |
| test suffix | `*.spec.ts` / `*.svelte.spec.ts` / `*.e2e.ts` | `vite.config.ts`, `playwright.config.ts`, `.cursor/rules/test.mdc` |
| runes | forced on project files | `vite.config.ts` `compilerOptions.runes` |
| prerender | `true` | `src/routes/+layout.ts` |
| trailingSlash | `always` | `src/routes/+layout.ts` |

### Recipe: Add a page

1. Draw the surface on the fig first. [DESIGN.md](./DESIGN.md). The designed product is `/` plus 404 only — do not add in-site nav.
2. Add `src/routes/{path}/+page.svelte`. Put shared UI in `src/lib`, not under another route.
3. Add `src/routes/{path}/{name}.e2e.ts`. Add `*.svelte.spec.ts` for new components and `*.spec.ts` for new modules.
4. If the page must scroll, lift the `overflow: hidden` lock in `layout.css` / `[data-shell]` and document it here.
5. Do not put page-specific UI in `src/lib`. Do not add comments in source; update this document or a new Page doc instead.
6. Add a catalog row in [`README.md`](./README.md) if the page gets its own `__docs` file.
7. Verify: `yarn check`, then `yarn test`.

### Recipe: Add a `src/lib` component

1. Add `src/lib/{path}/{Name}.svelte` and `{Name}.svelte.spec.ts`. Export from `#lib` only if other routes should import it.
2. Do not duplicate the component under `src/routes`. Do not skip the component test.
3. Verify: `yarn test:unit`.

### Recipe: Add a library module

1. Add `src/lib/{path}/{module}.ts` with `{module}.spec.ts`. Import as `#lib/{path}.js`.
2. Do not put shared logic in a `+page.svelte`. Do not skip the unit test.
3. Verify: `yarn test:unit`.

### Recipe: Change site identity

1. Edit the constants in `src/lib/meta.ts` (`SITE_NAME`, `SITE_TITLE`, `SITE_DESCRIPTION`, `THEME_COLOR`). Keep `SITE_TITLE` in sync with the home wordmark.
2. Mirror `name`, `short_name`, `description`, and `theme_color` in `static/site.webmanifest`.
3. Replace files in `static/` if the icon artwork changes. `asset()` filenames in `+layout.svelte` must match files that exist there.
4. Verify: `yarn check`, then `yarn test`.

### Recipe: Add an environment variable

1. Choose public vs private (`$env/static/public` vs `$env/static/private`). Document it here under Resource Bindings when that section is needed.
2. Do not put secrets in client components. Do not commit secret `.env` files.
3. Verify: `yarn dev` and the load or module that reads the value.

---

## Known Limitations and TODOs

### Placeholder home

`/` is a holding pattern (Three.js wordmark over a proof-of-concept ocean), not portfolio content. The replacement is designed in [DESIGN.md](./DESIGN.md) (`design/krampus-design.fig` Home artboards). Replace `/` and [HOME.md](./HOME.md) in a later implementation pass.

### Viewport does not scroll

`html, body` and `[data-shell]` are overflow-locked for the placeholder. The designed home scrolls; implementation must lift that CSS first.

### 404 is undeclared in `src/`

`adapter-static` uses `fallback: '404.html'`. There is no `src/routes/+error.svelte`. The 404 chrome is on the fig ([DESIGN.md](./DESIGN.md)); implement it with `+error.svelte` when `/` is replaced.

### Raster-in-SVG favicon

`static/favicon.svg` is a ~494KB raster embedded in SVG. Modern browsers prefer the SVG `<link rel="icon">` and will download it. A true vector replacement is out of scope until a source SVG exists.

### Prerender origin is env-dependent

Canonical, `og:url`, and `og:image` are baked at `yarn build` from `page.url`. The Pages **Build** job sets `ORIGIN` so those tags use `https://krampus-nuggets.github.io`. E2e sets `ORIGIN=http://localhost:4173`. A local `yarn build` without `ORIGIN` prerenders `http://sveltekit-prerender`. Isolated component tests see SvelteKit’s `a:` placeholder URL and fall back to pathnames.

### Square Open Graph image

`og:image` is the 512×512 web-app icon, so the Twitter card is `summary` rather than `summary_large_image`. A dedicated 1200×630 image is not in the tree.

### No portfolio information architecture in `src/`

About, work, and contact are windows on `/` in [DESIGN.md](./DESIGN.md), not extra SvelteKit routes. Do not grow this Application doc into a page catalog.

---

## Glossary

| Term | Definition |
|------|------------|
| **`#lib`** | Import alias mapped in `package.json` to `src/lib` |
| **adapter-static** | SvelteKit adapter that prerenders the site to `build/` for static hosts |
| **`BASE_PATH`** | Build-time `paths.base`; `/krampus` on GitHub Pages, empty in `vite dev` and local / e2e builds |
| **component test** | Vitest browser test matching `*.svelte.{test,spec}.{js,ts}` |
| **e2e test** | Playwright test matching `*.e2e.{ts,js}` |
| **placeholder** | Temporary `/` UI documented in [HOME.md](./HOME.md) |
| **runes** | Svelte 5 reactivity API; forced on for project files in `vite.config.ts` |
| **`site.webmanifest`** | Web app manifest at `/site.webmanifest` (name, relative icons, `start_url` `./`, `standalone`) |
| **unit test** | Vitest node test matching `*.{test,spec}.{js,ts}` excluding Svelte specs |
