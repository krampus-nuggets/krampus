# Home Page

The `/` page is a full-viewport placeholder: a black inset frame with a 3px white border and a lightweight Three.js extruded “krampus.” wordmark that spins on the Y axis until the real portfolio design lands.

End-to-end documentation for the home route at `src/routes/+page.svelte`.

---

## Related Systems

| Relationship | System | Mechanism | Notes / doc |
|--------------|--------|-----------|-------------|
| `shared` | Root layout | `src/routes/+layout.svelte` | Icons, SEO meta, locked viewport shell, Tailwind via `layout.css`. [SITE.md](./SITE.md) |
| `consumes` | Three.js | Dynamic `import('./scene')` from `Wordmark.svelte` | `FontLoader`, `ShapeGeometry`, `LineSegments` |
| `consumes` | Helvetiker typeface | `#lib/assets/helvetiker_regular.typeface.json` | Vendored Three.js example font; parsed, not fetched |
| `must-not-affect` | Future portfolio routes | Route-local `src/routes/wordmark/` | Wordmark is not exported from `#lib`; replace `/` without moving a shared primitive |

Repo layout is [BASE.md](./BASE.md). Application shell is [SITE.md](./SITE.md).

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Data Flow](#data-flow)
4. [Directory Structure](#directory-structure)
5. [Implementation Modules](#implementation-modules)
6. [Routing](#routing)
7. [Cross-Cutting Concerns](#cross-cutting-concerns)
8. [Extension Points](#extension-points)
9. [Known Limitations and TODOs](#known-limitations-and-todos)
10. [Glossary](#glossary)

---

## Overview

### Actors

| Actor | Type | Role |
|-------|------|------|
| Visitor | human | Opens `/` and sees the placeholder wordmark |
| Author | human | Replaces this page when the portfolio design exists |
| SvelteKit | system | SSR of the frame and `h1`; hydrates the canvas on the client |
| Three.js | system | Extruded text mesh, renderer, and Y-axis spin |
| Vitest | system | Unit tests for `fit.ts`; component tests for layout, page, and Wordmark |
| Playwright | system | E2e at phone, tablet, desktop, and ultrawide viewports |

### End-to-end narrative

A visitor hits `/`. The root layout paints a black, non-scrolling shell. The page draws a safe-area-aware inset and a 3px white border around a black stage. SSR emits `<h1>krampus.</h1>` and an empty canvas. On the client, `{@attach}` on the canvas dynamically imports `scene.ts`, builds a white filled front face and a wireframe extrusion from the vendored Helvetiker font, and spins that group around Y. Screen readers use the heading; the canvas is `aria-hidden`. Reduced motion freezes the wordmark at a slight angle. Tab hide pauses `requestAnimationFrame`.

### In scope / out of scope

| In scope | Out of scope |
|----------|----------------|
| `/` frame, Wordmark, fit/scene helpers, colocated tests | Future about / work / contact pages |
| Lightweight filled-face + wireframe extrusion (no lights, shadows, or postprocessing) | Troika, custom typefaces, or a real brand lockup |
| Viewport lock and safe-area inset as they apply to this placeholder | Hosting adapter choice — see [SITE.md](./SITE.md) |

### Technology stack

| Layer | Technology | Version / notes |
|-------|-----------|-----------------|
| UI | Svelte 5 runes | `{@attach}` for the canvas; no stores |
| 3D | `three` | `^0.188.0`; `FontLoader` from `three/addons`; filled face + line extrusion |
| Types | `@types/three` | `^0.188.0` |
| Styling | Scoped CSS + `layout.css` | 3px white border, black fill, `100dvh` lock |
| Tests | Vitest + Playwright | `fit.spec.ts`, `*.svelte.spec.ts`, `page.svelte.e2e.ts` |

### Key constraints

- `__docs` is the source of truth. Do not add comments in source.
- This is a disposable placeholder. Keep the 3D path cheap: filled front face only, line-segment extrusion, geometry built once, resize only updates camera and renderer size.
- Three.js must not run during SSR. `Wordmark.svelte` dynamic-imports `scene.ts` inside `{@attach}`.
- The npm `three` package does not ship example fonts. The typeface is vendored under `#lib/assets`.
- New work still needs unit, component, and e2e tests beside the files they cover.

---

## Architecture

```
Visitor
    |
    | GET /
    |
    v
src/app.html  (viewport-fit=cover)
    |
    v
src/routes/+layout.svelte
    |
    | layout.css  html/body 100dvh, overflow hidden, black
    | [data-shell] 100dvh overflow hidden
    | {@render children()}
    |
    v
src/routes/+page.svelte
    |
    | <title> from SITE_TITLE (#lib/meta.js)
    | [data-frame]  safe-area inset
    | [data-stage]  3px white border, black fill
    |
    v
src/routes/wordmark/Wordmark.svelte
    |
    | h1 "krampus."  (SSR fallback + accessible name)
    | canvas {@attach attachWordmark}  aria-hidden
    |
    |-- SSR: heading only
    `-- client: import('./scene') -> createWordmark(canvas)
                  |
                  | FontLoader.parse(helvetiker JSON)
                  | ShapeGeometry fill + LineSegments extrusion stroke
                  | ResizeObserver + rAF spin around Y
                  `-- dispose on attach teardown
```

### Page (`/`)

`src/routes/+page.svelte` owns the frame and stage. No load function. It mounts `Wordmark` inside `[data-stage]`.

### Wordmark (`src/routes/wordmark/Wordmark.svelte`)

Route-local. Renders the heading and canvas. `attachWordmark` is an `Attachment<HTMLCanvasElement>` that lazy-loads `createWordmark()`.

### Scene (`src/routes/wordmark/scene.ts`)

Browser-only. Builds the mesh, renderer, camera, resize loop, and animation frame. `export function createWordmark(canvas): WordmarkHandle` with `dispose()`.

### Fit (`src/routes/wordmark/fit.ts`)

Pure helpers: `capPixelRatio()`, `cameraDistance()`, `shouldAnimate()`, `shouldAntialias()`, plus `WORDMARK_TEXT`. Unit-tested in node; no WebGL.

---

## Data Flow

### 1. Request

1. Visitor requests `/`. File: SvelteKit router over `src/routes`.
2. `src/app.html` is the document shell (`viewport-fit=cover`).
3. `src/routes/+layout.svelte` wraps children in `[data-shell]` and writes icons plus site-wide meta (see [SITE.md](./SITE.md)).

### 2. Render (SSR)

4. `src/routes/+page.svelte` writes `<title>` from `SITE_TITLE` (`#lib/meta.js`), `[data-frame]`, and `[data-stage]`.
5. `Wordmark.svelte` outputs `<h1>krampus.</h1>` and a canvas. `{@attach}` does not run on the server.

### 3. Hydrate (client)

6. `attachWordmark` dynamic-imports `./scene` and calls `createWordmark(canvas)`.
7. `FontLoader.parse()` reads `#lib/assets/helvetiker_regular.typeface.json`.
8. `font.generateShapes()` builds “krampus.” A `ShapeGeometry` mesh (`FrontSide`, white `MeshBasicMaterial`) fills only the front face. `LineSegments` stroke the front contour, back contour, and depth struts — the extrusion is wireframe, not filled.
9. `ResizeObserver` on the canvas calls `capPixelRatio()` and `cameraDistance()` so the wordmark fits phone through ultrawide without regenerating geometry.
10. `requestAnimationFrame` increments `wordmark.rotation.y` when `shouldAnimate(prefersReducedMotion, documentHidden)` is true. Reduced motion sets `REDUCED_MOTION_ANGLE` and does not spin. Hidden tabs skip the spin but still render when visible again.
11. Attach teardown calls `dispose()`: cancel rAF, disconnect observer, dispose geometry, materials, and renderer.

### 4. Tests

12. Vitest `server` runs `fit.spec.ts`.
13. Vitest `client` renders layout, page, and Wordmark and asserts DOM contracts (not WebGL pixels).
14. Playwright opens `/` at 390×844, 768×1024, 1440×900, and 3440×1440 and asserts title, heading, canvas size, 3px white border, black fill, and no document scroll. A separate e2e case asserts head tags and that `/favicon.ico`, `/favicon.svg`, `/apple-touch-icon.png`, and `/site.webmanifest` return 200.

---

## Directory Structure

### Routes

```
src/routes/
  +layout.svelte                 # viewport shell, icons, SEO meta, children
  +layout.svelte.spec.ts         # component: children, head tags, no demo overlay
  layout.css                     # Tailwind + html/body lock
  +page.svelte                   # inset frame + stage; title from SITE_TITLE
  +page.svelte.spec.ts           # component: heading, title, border, black fill
  page.svelte.e2e.ts             # Playwright: four viewports, no scroll, metadata
  wordmark/
    Wordmark.svelte              # h1 + canvas {@attach}
    Wordmark.svelte.spec.ts      # component: heading + canvas
    fit.ts                       # dpr, camera distance, motion gates
    fit.spec.ts                  # Vitest unit
    scene.ts                     # createWordmark / dispose
```

### Library

```
src/lib/
  meta.ts                                    # SITE_TITLE used by this page’s <title>
  assets/
    helvetiker_regular.typeface.json         # vendored Three.js example font
```

### Modified Existing Files

| File | Change |
|------|--------|
| `src/app.html` | `viewport-fit=cover` on the viewport meta |
| `src/routes/+layout.svelte` | Full-viewport shell; `DemoLinks` removed |
| `src/routes/layout.css` | `100dvh`, overflow hidden, black background |
| `src/routes/+page.svelte` | Placeholder frame instead of the SvelteKit welcome |

### Related Files Outside This Tree

| File / system | Role |
|---------------|------|
| [SITE.md](./SITE.md) | Application shell, stack, deployment |
| [BASE.md](./BASE.md) | Where route-local UI belongs |
| `package.json` | `three` dependency, `@types/three` devDependency |
| `.cursor/rules/test.mdc` | Required test layers |

---

## Implementation Modules

### `fit.ts` (`src/routes/wordmark/fit.ts`)

- **`WORDMARK_TEXT`** — `'krampus.'`
- **`capPixelRatio(devicePixelRatio, cssWidth, cssHeight)`** — `Math.min(dpr, 2)`, then drop toward `sqrt(PIXEL_BUDGET / area)` when CSS pixels × dpr² would exceed 8e6. Empty size returns `1`.
- **`cameraDistance(boundsWidth, boundsHeight, boundsDepth, aspect)`** — perspective distance so a Y-spin of the bounding box plus `FIT_MARGIN` (1.3) stays in view. Adds `boundsDepth` so extrusion does not clip the near plane.
- **`shouldAnimate(prefersReducedMotion, documentHidden)`** — true only when both are false.
- **`shouldAntialias(pixelRatio)`** — true at 1× or below.
- **`centerOffset(min, max)`** — `-(min + max) / 2`, the translation that puts a bounding-box axis on the origin so Y-spin pivots on the wordmark midpoint instead of the leading glyph.

### `createWordmark` (`src/routes/wordmark/scene.ts`)

- Parse the vendored font; `font.generateShapes(WORDMARK_TEXT, 1)`.
- Front face: `ShapeGeometry` mesh, white `MeshBasicMaterial` with `FrontSide` only — the back of the letters is not filled.
- Extrusion: `LineSegments` from front contour, back contour, and depth struts (`LineBasicMaterial` white). No filled side or back faces.
- Fill and stroke geometries are translated with `centerOffset()` so the group origin is the glyph bounding-box midpoint. The group stays at `(0, 0, 0)` and rotates on Y around that center; the camera looks at the origin.
- `WebGLRenderer` on the given canvas: `alpha: false`, `powerPreference: 'low-power'`, antialias only when `shouldAntialias` of the initial ratio is true, clear color black.
- `matchMedia('(prefers-reduced-motion: reduce)')` and `visibilitychange` drive `shouldAnimate`.
- `ResizeObserver` updates `setPixelRatio`, `setSize`, `camera.aspect`, `camera.position.z`, and `camera.far`.
- Returns `{ dispose }`.

### `Wordmark` (`src/routes/wordmark/Wordmark.svelte`)

- No props.
- Heading is the accessible name and no-JS fallback. Canvas is stacked on top (`aria-hidden="true"`).
- `attachWordmark` ignores a late `createWordmark` if the canvas already tore down.

### Home page (`src/routes/+page.svelte`)

- No script state beyond importing `Wordmark`.
- Frame padding: `max(0.75rem, env(safe-area-inset-*))`.
- Stage: `border: 3px solid #fff`, black background, `overflow: hidden`.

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
+layout.svelte (shell, icons, SEO meta)
    |
    `-- / ----> +page.svelte ----> wordmark/Wordmark.svelte
```

### Route table

| Path | File | Load / actions | Purpose |
|------|------|----------------|---------|
| `/` | `src/routes/+page.svelte` | — | Placeholder home |

### Page data contract

No `+page.ts` or `+page.server.ts`. The page takes no `data`.

---

## Cross-Cutting Concerns

File: `src/routes/+page.svelte` `<svelte:head>` and `src/routes/layout.css`

1. Every visit sets `<title>` from `SITE_TITLE` (`#lib/meta.js`) so SvelteKit route announcements and the tab title match the wordmark. Favicons and other head tags are layout-owned; see [SITE.md](./SITE.md).
2. The non-scrolling viewport is a layout concern; this page assumes `html, body` and `[data-shell]` are `overflow: hidden` and `100dvh`.
3. The canvas is decorative. The `h1` remains in the accessibility tree.

---

## Extension Points

This page is meant to be deleted or replaced when the portfolio design exists. Do not grow Wordmark into a shared `#lib` primitive unless a later design actually reuses it.

### Contracts to honour

| Kind | Values / pattern | Where enforced |
|------|------------------|----------------|
| route | `/` | `src/routes/+page.svelte` |
| copy | `WORDMARK_TEXT` (`krampus.`) | `src/routes/wordmark/fit.ts` |
| test suffix | `*.spec.ts` / `*.svelte.spec.ts` / `*.e2e.ts` | `.cursor/rules/test.mdc` |

### Recipe: Replace the placeholder

1. Remove `src/routes/wordmark/` and swap `src/routes/+page.svelte` for the real home.
2. Drop or keep the viewport lock in `layout.css` depending on whether the new design scrolls. Document the choice in [SITE.md](./SITE.md).
3. Remove `helvetiker_regular.typeface.json` if nothing else uses it.
4. Rewrite this document (or replace it with the new Page doc) and update the catalog.

### Recipe: Change the wordmark copy or spin

1. Edit `WORDMARK_TEXT` or `SPIN_RADIANS_PER_SECOND` in `fit.ts`.
2. Update heading assertions in the component and e2e tests.
3. Verify: `yarn test:unit` and `yarn test:e2e`.

---

## Known Limitations and TODOs

### Placeholder, not the portfolio

`/` is a holding pattern. There is no about, work, or contact content.

### Helvetiker, not a brand typeface

The font is the Three.js example face, vendored because npm `three` no longer ships `examples/fonts`. It is not a design-system choice.

### One-pixel stroke

`LineBasicMaterial` is 1 CSS/device pixel on most GPUs (WebGL line width is not widely supported). The extrusion reads as a wireframe, not a thick stroke.

### Viewport lock is global

`overflow: hidden` on `html, body` will clip any future scrolling page until the layout CSS is changed. See [SITE.md](./SITE.md).

### Three.js chunk size

The dynamically imported scene still pulls a large `three` chunk. Acceptable for a single-page placeholder; do not add postprocessing or extra addons without revisiting this.

---

## Glossary

| Term | Definition |
|------|------------|
| **`{@attach}`** | Svelte 5 attachment that runs when the canvas mounts and returns a dispose function |
| **extrusion stroke** | Front/back glyph contours plus depth struts drawn with `LineSegments`, not filled side faces |
| **`createWordmark()`** | Browser-only scene factory in `scene.ts` |
| **fit** | Pure sizing helpers in `fit.ts` (dpr cap, camera distance, motion gates) |
| **placeholder** | Temporary `/` UI until the real portfolio design exists |
| **Wordmark** | Route-local component that owns the heading and Three.js canvas |
