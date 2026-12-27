# Krampus Application

End-to-end documentation for the Krampus SvelteKit app in `src/`. The site is the personal developer portfolio; it currently ships a full-viewport 3D placeholder on `/` while the real design is in progress.

---

## Related Systems

| Relationship | System | Mechanism | Notes / doc |
|--------------|--------|-----------|-------------|
| `shared` | Root layout | `src/routes/+layout.svelte` | Favicon, locked `100dvh` shell, Tailwind via `layout.css` |
| `sibling` | Home placeholder | `/` | Frame, wordmark, tests. [HOME.md](./HOME.md) |
| `consumes` | Vite / SvelteKit | `vite.config.ts` | Dev server, build, adapter-auto, forced runes |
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
8. [Deployment](#deployment)
9. [Extension Points](#extension-points)
10. [Known Limitations and TODOs](#known-limitations-and-todos)
11. [Glossary](#glossary)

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

### End-to-end narrative

A visitor hits the origin. SvelteKit renders `src/routes/+layout.svelte`, which injects the favicon, imports Tailwind via `layout.css`, and wraps the page in a black non-scrolling shell. `/` is the placeholder home documented in [HOME.md](./HOME.md): inset frame, 3px white border, spinning “krampus.” wordmark. There are no other public routes.

### In scope / out of scope

| In scope | Out of scope |
|----------|----------------|
| Root layout, `layout.css`, `app.html`, shared `#lib` assets | Wordmark geometry, spin, and fit math — [HOME.md](./HOME.md) |
| Vite, Vitest, and Playwright config that run the app | Future portfolio sections (about, work, contact) — add Page docs when they exist |
| Adapter-auto deploy surface | Inventing a monorepo or `packages/` tree — see [BASE.md](./BASE.md) |

### Technology stack

| Layer | Technology | Version / notes |
|-------|-----------|-----------------|
| UI | Svelte | `^5.57.3`, runes forced for project files |
| Routing | SvelteKit | `^3.2.0` |
| Bundler | Vite | `^8.3.8` with `@sveltejs/vite-plugin-svelte` |
| Styling | Tailwind CSS | `^4.3.5` plus `@tailwindcss/typography`; placeholder uses scoped CSS |
| 3D | `three` | `^0.188.0`; types `@types/three` `^0.188.0` |
| Images | `@sveltejs/enhanced-img` | `^1.0.1`; imported images use `<enhanced:img>` |
| Types | TypeScript | `^6.0.3`, `strict` |
| Unit / component tests | Vitest | `^5.1.0`, `@vitest/browser-playwright`, `vitest-browser-svelte` |
| E2e tests | Playwright | `^1.65.1` (`@playwright/test` and `playwright`) |
| Deploy | `@sveltejs/adapter-auto` | `^8.0.1`; host not chosen |
| Package manager | Yarn | scripts in `package.json` |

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
    | favicon from #lib/assets/favicon.svg
    | [data-shell]
    | {@render children()}
    |
    `-- /  --> src/routes/+page.svelte
               placeholder home  (HOME.md)
```

### HTML shell (`src/app.html`)

Document template. `lang="en"`, viewport meta with `viewport-fit=cover` (safe-area padding on `/`), `data-sveltekit-preload-data="hover"` on `body`, and a `display: contents` wrapper around `%sveltekit.body%`.

### Root layout (`src/routes/+layout.svelte`)

Wraps every page. Sets the favicon in `<svelte:head>`, then renders children inside `[data-shell]` (`100dvh`, overflow hidden, black).

### Home (`/`)

Placeholder documented in [HOME.md](./HOME.md). No load function.

### Shared library (`src/lib`)

`#lib` maps to `src/lib` via `package.json` `imports`. The barrel `src/lib/index.ts` is empty. Assets: favicon and the Helvetiker typeface used by the home wordmark.

---

## Data Flow

### 1. Request

1. Visitor requests `/`. File: SvelteKit router over `src/routes`.
2. `src/app.html` is the document shell.
3. `src/routes/+layout.svelte` runs for every match:
   - Imports `./layout.css`
   - Imports favicon from `#lib/assets/favicon.svg`
   - Receives `children` via `$props()` (`LayoutProps` from `./$types`)

### 2. Render

4. Layout writes the favicon `<link>` in `<svelte:head>`.
5. Layout renders `[data-shell]` then `{@render children()}`.
6. `/` follows the home flow in [HOME.md](./HOME.md) (frame, heading, client-only Three.js).

### 3. Tests

7. Vitest `server` runs `src/routes/wordmark/fit.spec.ts`.
8. Vitest `client` renders `+layout.svelte`, `+page.svelte`, and `Wordmark.svelte`.
9. Playwright e2e builds the app, previews on port 4173, and asserts `/` at four viewports. Details in [HOME.md](./HOME.md).

### 4. Result

10. The visitor sees a black, non-scrolling frame with a spinning “krampus.” wordmark.

---

## Directory Structure

### Routes

```
src/routes/
  +layout.svelte                         # root layout: favicon, viewport shell
  +layout.svelte.spec.ts                 # component test
  layout.css                             # Tailwind + html/body lock
  +page.svelte                           # placeholder home
  +page.svelte.spec.ts                   # component test
  page.svelte.e2e.ts                     # Playwright e2e
  wordmark/                              # route-local 3D wordmark (HOME.md)
```

### Library

```
src/lib/
  index.ts                               # #lib barrel (empty)
  assets/
    favicon.svg                          # layout favicon
    helvetiker_regular.typeface.json     # home wordmark font
```

### App shell and config

```
src/app.html                             # HTML template (viewport-fit=cover)
src/app.d.ts                             # App namespace stubs
vite.config.ts                           # plugins, adapter-auto, runes, Vitest projects
playwright.config.ts                     # webServer on 4173, *.e2e.{ts,js}
package.json                             # Yarn scripts, #lib imports, three
tsconfig.json                            # extends $app/tsconfig, strict
```

### Modified Existing Files

Bootstrap welcome, `DemoLinks`, `/demo/playwright`, and `src/lib/vitest-examples` were removed when the placeholder home landed.

### Related Files Outside This Tree

| File / system | Role |
|---------------|------|
| [BASE.md](./BASE.md) | Repo layout and where new code belongs |
| [HOME.md](./HOME.md) | Placeholder `/` page and Three.js wordmark |
| `.cursor/rules/test.mdc` | Required test layers and file names |
| `.cursor/mcp.json` | MCP servers (open-pencil) |

---

## Implementation Modules

Home page modules (`Wordmark`, `createWordmark`, `fit.ts`) are documented in [HOME.md](./HOME.md).

### Root layout (`src/routes/+layout.svelte`)

1. Import `layout.css`, favicon, `LayoutProps`
2. `let { children }: LayoutProps = $props()`
3. `<svelte:head>` favicon link
4. `[data-shell]` wrapping `{@render children()}`

### `#lib` barrel (`src/lib/index.ts`)

Empty placeholder. Shared public exports should be added here (or imported via `#lib/{path}`) when portfolio modules exist. The typeface is imported as `#lib/assets/helvetiker_regular.typeface.json`, not through the barrel.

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
+layout.svelte (favicon, Tailwind, locked shell)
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
3. The layout sets the favicon from `#lib/assets/favicon.svg`.
4. `viewport-fit=cover` in `src/app.html` lets the home frame pad with `env(safe-area-inset-*)`.

Re-enable scrolling: change `layout.css` and `[data-shell]` when the first scrolling page lands, and update this document.

---

## Deployment

Adapter: `@sveltejs/adapter-auto`
Host: not chosen
Defined in: `vite.config.ts` (`sveltekit({ adapter: adapter() })`)

| Surface | How it is produced | Notes |
|---------|--------------------|-------|
| Development | `yarn dev` | Vite dev server |
| Production build | `yarn build` | Adapter-auto picks a supported platform at build time |
| Preview | `yarn preview` | Local production preview |
| E2e | `yarn test:e2e` | `playwright.config.ts` runs `yarn build && yarn preview` on port 4173 |

A production host may require swapping `adapter-auto` for a platform adapter. Until then, deploy behaviour is whatever adapter-auto detects.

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

### Recipe: Add a page

1. Add `src/routes/{path}/+page.svelte`. Put shared UI in `src/lib`, not under another route.
2. Add `src/routes/{path}/{name}.e2e.ts`. Add `*.svelte.spec.ts` for new components and `*.spec.ts` for new modules.
3. If the page must scroll, lift the `overflow: hidden` lock in `layout.css` / `[data-shell]` and document it here.
4. Do not put page-specific UI in `src/lib`. Do not add comments in source; update this document or a new Page doc instead.
5. Add a catalog row in [`README.md`](./README.md) if the page gets its own `__docs` file.
6. Verify: `yarn check`, then `yarn test`.

### Recipe: Add a `src/lib` component

1. Add `src/lib/{path}/{Name}.svelte` and `{Name}.svelte.spec.ts`. Export from `#lib` only if other routes should import it.
2. Do not duplicate the component under `src/routes`. Do not skip the component test.
3. Verify: `yarn test:unit`.

### Recipe: Add a library module

1. Add `src/lib/{path}/{module}.ts` with `{module}.spec.ts`. Import as `#lib/{path}`.
2. Do not put shared logic in a `+page.svelte`. Do not skip the unit test.
3. Verify: `yarn test:unit`.

### Recipe: Add an environment variable

1. Choose public vs private (`$env/static/public` vs `$env/static/private`). Document it here under Resource Bindings when that section is needed.
2. Do not put secrets in client components. Do not commit secret `.env` files.
3. Verify: `yarn dev` and the load or module that reads the value.

---

## Known Limitations and TODOs

### Placeholder home

`/` is a Three.js holding pattern, not portfolio content. Replace it and [HOME.md](./HOME.md) when the design exists.

### Viewport does not scroll

`html, body` and `[data-shell]` are overflow-locked for the placeholder. A later scrolling page must change that CSS first.

### Adapter not pinned

`adapter-auto` defers the host decision. A real deploy will need an explicit adapter and a Deployment update here.

### No portfolio information architecture

There are no about, work, or contact routes. Add Page documents when those routes exist; do not grow this Application doc into a page catalog.

---

## Glossary

| Term | Definition |
|------|------------|
| **`#lib`** | Import alias mapped in `package.json` to `src/lib` |
| **adapter-auto** | SvelteKit adapter that selects a supported deploy target at build time |
| **component test** | Vitest browser test matching `*.svelte.{test,spec}.{js,ts}` |
| **e2e test** | Playwright test matching `*.e2e.{ts,js}` |
| **placeholder** | Temporary `/` UI documented in [HOME.md](./HOME.md) |
| **runes** | Svelte 5 reactivity API; forced on for project files in `vite.config.ts` |
| **unit test** | Vitest node test matching `*.{test,spec}.{js,ts}` excluding Svelte specs |
