# Krampus Application

End-to-end documentation for the Krampus SvelteKit app in `src/`. The site is the personal developer portfolio; it still renders the framework welcome page and sv add-on demos.

---

## Related Systems

| Relationship | System | Mechanism | Notes / doc |
|--------------|--------|-----------|-------------|
| `shared` | Root layout | `src/routes/+layout.svelte` wraps every route | Favicon, Tailwind, `DemoLinks` overlay |
| `sibling` | Playwright demo route | `/demo/playwright` | Bootstrap e2e sample, not portfolio content |
| `shared` | Vitest examples | `#lib` under `src/lib/vitest-examples` | Unit and component sample modules; not rendered on `/` |
| `consumes` | Vite / SvelteKit | `vite.config.ts` | Dev server, build, adapter-auto, forced runes |
| `must-not-affect` | Future portfolio pages | Shared `+layout.svelte` | Layout overlay and CSS apply to every route until removed |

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
| Visitor | human | Opens `/` or `/demo/playwright` in a browser |
| Author | human | Runs Yarn scripts, edits `src/` and `__docs` |
| Vite + SvelteKit | system | Dev server, SSR/CSR, routing, build |
| Vitest | system | Unit (`server`) and component (`client`) tests |
| Playwright | system | E2e tests against `yarn build && yarn preview` on port 4173 |

### End-to-end narrative

A visitor hits the origin. SvelteKit renders `src/routes/+layout.svelte`, which injects the favicon, imports Tailwind via `layout.css`, renders the child page, then mounts `DemoLinks`. `/` is still the default "Welcome to SvelteKit" markup. `/demo/playwright` is a one-line heading used by the Playwright sample. `src/lib/vitest-examples` is not on those pages; it exists so Vitest unit and component projects have something to run.

### In scope / out of scope

| In scope | Out of scope |
|----------|----------------|
| Current `src/routes` pages, root layout, and demo overlay | Future portfolio sections (about, work, contact) — add Page docs when they exist |
| `src/lib` barrel, favicon, Vitest example modules | Hosting provider and a pinned adapter — see Deployment |
| Vite, Vitest, and Playwright config that run the app | Inventing a monorepo or `packages/` tree — see [BASE.md](./BASE.md) |

### Technology stack

| Layer | Technology | Version / notes |
|-------|-----------|-----------------|
| UI | Svelte | `^5.57.3`, runes forced for project files |
| Routing | SvelteKit | `^3.2.0` |
| Bundler | Vite | `^8.3.8` with `@sveltejs/vite-plugin-svelte` |
| Styling | Tailwind CSS | `^4.3.5` plus `@tailwindcss/typography` |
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
- Shared layout changes apply to every route. The `DemoLinks` overlay is currently global.
- `temp/` is not part of the project. Do not cite it.

---

## Architecture

```
Visitor
    |
    | GET /
    | GET /demo/playwright
    |
    v
src/app.html
    |
    | %sveltekit.head% / %sveltekit.body%
    |
    v
src/routes/+layout.svelte
    |
    | layout.css (Tailwind + typography)
    | favicon from #lib/assets/favicon.svg
    | {@render children()}
    | DemoLinks (fixed overlay)
    |
    |-- /  --> src/routes/+page.svelte
    |         "Welcome to SvelteKit"
    |
    `-- /demo/playwright
              src/routes/demo/playwright/+page.svelte
              e2e: page.svelte.e2e.ts

src/lib/vitest-examples/
    |
    | greet.ts          <-- unit: greet.spec.ts (Vitest server)
    | Welcome.svelte    <-- component: Welcome.svelte.spec.ts (Vitest client)
    |
    `-- not mounted on any route
```

### HTML shell (`src/app.html`)

Document template. `lang="en"`, viewport meta, `data-sveltekit-preload-data="hover"` on `body`, and a `display: contents` wrapper around `%sveltekit.body%`.

### Root layout (`src/routes/+layout.svelte`)

Wraps every page. Sets the favicon in `<svelte:head>`, renders the page slot, then always renders `DemoLinks`.

### Home (`/`)

`src/routes/+page.svelte` — static welcome heading and a link to the SvelteKit docs. No load function.

### Playwright demo (`/demo/playwright`)

`src/routes/demo/playwright/+page.svelte` — a single `h1`. Exists so the bootstrap e2e test has a target.

### Shared library (`src/lib`)

`#lib` maps to `src/lib` via `package.json` `imports`. The barrel `src/lib/index.ts` is empty. `vitest-examples` is sample test surface, not site UI.

---

## Data Flow

### 1. Request

1. Visitor requests `/` or `/demo/playwright`. File: SvelteKit router over `src/routes`.
2. `src/app.html` is the document shell.
3. `src/routes/+layout.svelte` runs for every match:
   - Imports `./layout.css`
   - Imports `DemoLinks` from `./demo/DemoLinks.svelte`
   - Imports favicon from `#lib/assets/favicon.svg`
   - Receives `children` via `$props()` (`LayoutProps` from `./$types`)

### 2. Render

4. Layout writes the favicon `<link>` in `<svelte:head>`.
5. Layout renders `{@render children()}`.
6. For `/`, `+page.svelte` outputs an `h1` and a docs paragraph.
7. For `/demo/playwright`, `+page.svelte` outputs `<h1>Playwright e2e test demo</h1>`.
8. Layout then renders `<DemoLinks />`, a fixed overlay listing the playwright demo and a home link (`resolve` from `$app/paths`).

### 3. Tests (not visitor-facing)

9. Vitest `server` runs `src/lib/vitest-examples/greet.spec.ts` against `greet()`.
10. Vitest `client` renders `Welcome.svelte` in a Playwright browser and asserts greetings.
11. Playwright e2e builds the app, previews on port 4173, opens `/demo/playwright`, and asserts the `h1` is visible.

### 4. Result

12. The visitor sees the bootstrap welcome or demo heading, plus the yellow demo overlay on every page.

---

## Directory Structure

### Routes

```
src/routes/
  +layout.svelte                         # root layout: favicon, children, DemoLinks
  layout.css                             # @import tailwindcss; typography plugin
  +page.svelte                           # home welcome markup
  demo/
    DemoLinks.svelte                     # fixed overlay listing sv add-on demos
    playwright/
      +page.svelte                       # demo heading
      page.svelte.e2e.ts                 # Playwright e2e for this route
```

### Library

```
src/lib/
  index.ts                               # #lib barrel (empty)
  assets/
    favicon.svg                          # layout favicon
  vitest-examples/
    greet.ts                             # greet(name) -> "Hello, {name}!"
    greet.spec.ts                        # Vitest unit
    Welcome.svelte                       # host/guest headings via greet()
    Welcome.svelte.spec.ts               # Vitest component (browser)
```

### App shell and config

```
src/app.html                             # HTML template
src/app.d.ts                             # App namespace stubs
vite.config.ts                           # plugins, adapter-auto, runes, Vitest projects
playwright.config.ts                     # webServer on 4173, *.e2e.{ts,js}
package.json                             # Yarn scripts, #lib imports
tsconfig.json                            # extends $app/tsconfig, strict
```

### Modified Existing Files

Greenfield bootstrap. No later feature edits. This document describes the tree as created by `sv`.

### Related Files Outside This Tree

| File / system | Role |
|---------------|------|
| [BASE.md](./BASE.md) | Repo layout and where new code belongs |
| `.cursor/rules/test.mdc` | Required test layers and file names |
| `.cursor/mcp.json` | MCP servers (open-pencil) |

---

## Implementation Modules

### `greet` (`src/lib/vitest-examples/greet.ts`)

- Export: `greet(name: string): string`
- Returns `'Hello, ' + name + '!'`
- Used by `Welcome.svelte` and `greet.spec.ts`
- Not imported by any route

### `Welcome` (`src/lib/vitest-examples/Welcome.svelte`)

- Props (`$props()`): `host` (default `'SvelteKit'`), `guest` (default `'Vitest'`)
- Renders `greet(host)` in an `h1` and `greet(guest)` in a `p`
- Covered by `Welcome.svelte.spec.ts` via `render` from `vitest-browser-svelte`

### Home page (`src/routes/+page.svelte`)

- No script, no load
- Static `h1` "Welcome to SvelteKit" and a link to https://svelte.dev/docs/kit
- No page-level unit, component, or e2e test yet (bootstrap leftover)

### Playwright demo page (`src/routes/demo/playwright/+page.svelte`)

- Static `h1` "Playwright e2e test demo"
- E2e: `page.svelte.e2e.ts` — `page.goto('/demo/playwright')`, expect `h1` visible

### `DemoLinks` (`src/routes/demo/DemoLinks.svelte`)

- Builds `demos = [{ name: 'playwright', href: resolve('/demo/playwright') }]`
- Renders a fixed overlay: list of demo links plus `resolve('/')` as home
- Imported only from `+layout.svelte`, so it appears on every page

### Root layout (`src/routes/+layout.svelte`)

1. Import `layout.css`, `DemoLinks`, favicon, `LayoutProps`
2. `let { children }: LayoutProps = $props()`
3. `<svelte:head>` favicon link
4. `{@render children()}` then `<DemoLinks />`

### `#lib` barrel (`src/lib/index.ts`)

Empty placeholder. Shared public exports should be added here (or imported via `#lib/{path}`) when portfolio modules exist.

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
+layout.svelte (favicon, Tailwind, DemoLinks)
    |
    |-- / --------------------> +page.svelte
    |
    `-- /demo/playwright -----> demo/playwright/+page.svelte
```

### Route table

| Path | File | Load / actions | Purpose |
|------|------|----------------|---------|
| `/` | `src/routes/+page.svelte` | — | Bootstrap welcome |
| `/demo/playwright` | `src/routes/demo/playwright/+page.svelte` | — | Playwright demo target |

### Page data contract

No `+page.ts` or `+page.server.ts`. Pages take no `data`. `DemoLinks` uses `resolve` from `$app/paths` so links respect the base path.

---

## Cross-Cutting Concerns

File: `src/routes/+layout.svelte` and `src/routes/layout.css`

1. `layout.css` imports Tailwind and registers `@tailwindcss/typography`. Every route inherits that stylesheet.
2. The layout sets the favicon from `#lib/assets/favicon.svg`.
3. `DemoLinks` is rendered after the page slot, so the overlay is global.

Removing the overlay: delete the `<DemoLinks />` usage and import from `+layout.svelte`, then `src/routes/demo/DemoLinks.svelte` if unused.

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

This application is a single SvelteKit tree. It is meant to absorb new pages under `src/routes`, shared UI under `src/lib`, and docs under `__docs`. The shared layout is the hard part: anything added to `+layout.svelte` runs on every route.

### Contracts to honour

| Kind | Values / pattern | Where enforced |
|------|------------------|----------------|
| route | `/`, `/demo/playwright` | `src/routes` |
| `#lib` | `#lib`, `#lib/*` | `package.json` `imports` |
| test suffix | `*.spec.ts` / `*.svelte.spec.ts` / `*.e2e.ts` | `vite.config.ts`, `playwright.config.ts`, `.cursor/rules/test.mdc` |
| runes | forced on project files | `vite.config.ts` `compilerOptions.runes` |

### Recipe: Add a page

1. Add `src/routes/{path}/+page.svelte`. Put shared UI in `src/lib`, not under another route.
2. Add `src/routes/{path}/{name}.e2e.ts`. Add `*.svelte.spec.ts` for new components and `*.spec.ts` for new modules.
3. Do not put page-specific UI in `src/lib`. Do not add comments in source; update this document or a new Page doc instead.
4. Add a catalog row in [`README.md`](./README.md) if the page gets its own `__docs` file.
5. Verify: `yarn check`, then `yarn test`.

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

### Default welcome page

`/` is still the SvelteKit placeholder. Portfolio content has not been designed or implemented. Replace `src/routes/+page.svelte` with a Page doc when that work starts.

### Global demo overlay

`DemoLinks` is mounted from the root layout, so every future page shows the yellow "sv addon demos" chip until the overlay is removed.

### Adapter not pinned

`adapter-auto` defers the host decision. A real deploy will need an explicit adapter and a Deployment update here.

### Incomplete tests on bootstrap routes

The home page has no e2e or component test. `Welcome.svelte` is not used on a route. New work must still ship all three test layers; this document does not require backfilling the bootstrap samples.

### No portfolio information architecture

There are no about, work, or contact routes. Add Page documents when those routes exist; do not grow this Application doc into a page catalog.

---

## Glossary

| Term | Definition |
|------|------------|
| **`#lib`** | Import alias mapped in `package.json` to `src/lib` |
| **adapter-auto** | SvelteKit adapter that selects a supported deploy target at build time |
| **component test** | Vitest browser test matching `*.svelte.{test,spec}.{js,ts}` |
| **DemoLinks** | Root-layout overlay listing sv add-on demo routes |
| **e2e test** | Playwright test matching `*.e2e.{ts,js}` |
| **runes** | Svelte 5 reactivity API; forced on for project files in `vite.config.ts` |
| **unit test** | Vitest node test matching `*.{test,spec}.{js,ts}` excluding Svelte specs |
