# Home Page

The `/` page is a full-viewport placeholder: a black inset frame with a 3px white border, a pixelated black ocean with white crests and gray foam, and a lightweight Three.js extruded “krampus.” wordmark that spins on the Y axis in front of it until the real portfolio design lands. The ocean is now the designed global desktop ([DESIGN.md](./DESIGN.md)); this page still uses it only behind the placeholder wordmark.

End-to-end documentation for the home route at `src/routes/+page.svelte`.

---

## Related Systems

| Relationship | System | Mechanism | Notes / doc |
|--------------|--------|-----------|-------------|
| `shared` | Root layout | `src/routes/+layout.svelte` | Icons, SEO meta, locked viewport shell, Tailwind via `layout.css`. [SITE.md](./SITE.md) |
| `consumes` | Three.js | Dynamic `import('./scene')` from `Wordmark.svelte` | `FontLoader`, `ShapeGeometry`, `LineSegments` |
| `consumes` | Helvetiker typeface | `#lib/assets/helvetiker_regular.typeface.json` | Vendored Three.js example font; parsed, not fetched |
| `consumes` | WebGL2 | `canvas.getContext('webgl2')` in `src/routes/ocean/renderer.ts` | Ocean background. No library. Falls back to the black stage |
| `consumes` | Motion gate | `#lib/motion.js` `shouldAnimate()` | Shared by the ocean timer and the wordmark spin |
| `must-not-affect` | Future portfolio routes | Route-local `src/routes/wordmark/` and `src/routes/ocean/` | Neither is exported from `#lib`; replace `/` without moving a shared primitive |
| `upstream` | Design | `design/krampus-design.fig` Home artboards | Replacement for this placeholder. [DESIGN.md](./DESIGN.md) |

Repo layout is [BASE.md](./BASE.md). Application shell is [SITE.md](./SITE.md). Design process is [DESIGN.md](./DESIGN.md).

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
| WebGL2 | system | Low-resolution ocean background, eight steps per second |
| Vitest | system | Unit tests for `fit.ts`, `grid.ts`, and `motion.ts`; component tests for layout, page, Ocean, and Wordmark |
| Playwright | system | E2e at phone, tablet, desktop, and ultrawide viewports |

### End-to-end narrative

A visitor hits `/`. The root layout paints a black, non-scrolling shell. The page draws a safe-area-aware inset and a 3px white border around a black stage. SSR emits `<h1>krampus.</h1>` and two empty canvases. On the client, `Ocean.svelte` draws a coarse pixel grid of drifting crests and foam behind everything else, and advances it eight times per second. For the wordmark, `{@attach}` on the canvas dynamically imports `scene.ts`, builds a white filled front face and a wireframe extrusion from the vendored Helvetiker font, and spins that group around Y. The wordmark canvas is transparent so the ocean shows through; the flat `h1` switches to `opacity: 0` once the scene is ready. Screen readers use the heading; both canvases are `aria-hidden`. Reduced motion freezes the wordmark at a slight angle and holds the ocean on one frame. Hiding the tab stops the ocean timer and pauses `requestAnimationFrame`.

### In scope / out of scope

| In scope | Out of scope |
|----------|----------------|
| `/` frame, Wordmark, fit/scene helpers, colocated tests | Future about / work / contact pages |
| Ocean background (designed desktop, still only on this placeholder) | Lifting ocean into the layout for Home and 404 — later implementation of [DESIGN.md](./DESIGN.md) |
| Lightweight filled-face + wireframe extrusion (no lights, shadows, or postprocessing) | Troika, custom typefaces, or a real brand lockup |
| Viewport lock and safe-area inset as they apply to this placeholder | Hosting adapter choice — see [SITE.md](./SITE.md) |

### Technology stack

| Layer | Technology | Version / notes |
|-------|-----------|-----------------|
| UI | Svelte 5 runes | `{@attach}` for the canvas; no stores |
| 3D | `three` | `^0.188.0`; `FontLoader` from `three/addons`; filled face + line extrusion |
| Background | WebGL2 | No dependency; one draw call, two texture samples per pixel |
| Types | `@types/three` | `^0.188.0` |
| Styling | Scoped CSS + `layout.css` | 3px white border, black fill, `100dvh` lock |
| Tests | Vitest + Playwright | `fit.spec.ts`, `grid.spec.ts`, `motion.spec.ts`, `*.svelte.spec.ts`, `page.svelte.e2e.ts` |

### Key constraints

- `__docs` is the source of truth. Do not add comments in source.
- This is a disposable placeholder. Keep the 3D path cheap: filled front face only, line-segment extrusion, geometry built once, resize only updates camera and renderer size.
- Keep the ocean cheap: one canvas pixel per 4×4 CSS pixels, a timer instead of a per-frame loop, and no more than two texture samples per pixel.
- The ocean must not import from `wordmark/` or Three.js, so either can be removed alone.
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
    |-- src/routes/ocean/Ocean.svelte          (behind)
    |     [data-ocean] {@attach attachOcean}
    |     canvas  aria-hidden, image-rendering: pixelated
    |     createOcean(canvas) -> WebGL2, or null (stage stays black)
    |     ResizeObserver + setInterval, 8 steps per second
    |
    v
src/routes/wordmark/Wordmark.svelte            (in front, transparent canvas)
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

`src/routes/+page.svelte` owns the frame and stage. No load function. It mounts `Ocean` and then `Wordmark` inside `[data-stage]`, so the wordmark paints on top.

### Ocean (`src/routes/ocean/`)

Route-local. `Ocean.svelte` owns sizing, the step timer, and motion gates. `renderer.ts` owns WebGL2. `grid.ts` holds the pure math and the generated noise tile.

### Wordmark (`src/routes/wordmark/Wordmark.svelte`)

Route-local. Renders the heading and canvas. `attachWordmark` is an `Attachment<HTMLCanvasElement>` that lazy-loads `createWordmark()`.

### Scene (`src/routes/wordmark/scene.ts`)

Browser-only. Builds the mesh, renderer, camera, resize loop, and animation frame. `export function createWordmark(canvas): WordmarkHandle` with `dispose()`.

### Fit (`src/routes/wordmark/fit.ts`)

Pure helpers: `capPixelRatio()`, `cameraDistance()`, `shouldAntialias()`, plus `WORDMARK_TEXT`. Unit-tested in node; no WebGL.

### Motion (`src/lib/motion.ts`)

`shouldAnimate()`, imported as `#lib/motion.js` by both layers.

---

## Data Flow

### 1. Request

1. Visitor requests `/`. File: SvelteKit router over `src/routes`.
2. `src/app.html` is the document shell (`viewport-fit=cover`).
3. `src/routes/+layout.svelte` wraps children in `[data-shell]` and writes icons plus site-wide meta (see [SITE.md](./SITE.md)).

### 2. Render (SSR)

4. `src/routes/+page.svelte` writes `<title>` from `SITE_TITLE` (`#lib/meta.js`), `[data-frame]`, and `[data-stage]`.
5. `Ocean.svelte` outputs a 0×0 canvas and `Wordmark.svelte` outputs `<h1>krampus.</h1>` and a canvas. `{@attach}` does not run on the server.

### 3. Hydrate (client)

6. `attachWordmark` dynamic-imports `./scene` and calls `createWordmark(canvas)`.
7. `FontLoader.parse()` reads `#lib/assets/helvetiker_regular.typeface.json`.
8. `font.generateShapes()` builds “krampus.” A `ShapeGeometry` mesh (`FrontSide`, white `MeshBasicMaterial`) fills only the front face. `LineSegments` stroke the front contour, back contour, and depth struts — the extrusion is wireframe, not filled.
9. `ResizeObserver` on the canvas calls `capPixelRatio()` and `cameraDistance()` so the wordmark fits phone through ultrawide without regenerating geometry.
10. `requestAnimationFrame` increments `wordmark.rotation.y` when `shouldAnimate(prefersReducedMotion, documentHidden)` is true. Reduced motion sets `REDUCED_MOTION_ANGLE` and does not spin. Hidden tabs skip the spin but still render when visible again.
    - Once `createWordmark()` returns, `sceneReady` sets the `h1` to `opacity: 0`. If the scene fails to start, the flat heading stays visible.
    - Separately, `attachOcean` calls `createOcean(canvas)`, sizes the canvas with `gridSize()`, and draws step 0. `setInterval` then draws one step every 125ms while `shouldAnimate()` is true. Resizing redraws the current step immediately.
11. Attach teardown calls `dispose()`: cancel rAF, disconnect observer, dispose geometry, materials, and renderer. The ocean clears its timer, disconnects its observer, deletes its GL objects, and releases the context with `WEBGL_lose_context`.

### 4. Tests

12. Vitest `server` runs `fit.spec.ts`, `grid.spec.ts`, and `src/lib/motion.spec.ts`.
13. Vitest `client` renders layout, page, Ocean, and Wordmark and asserts DOM contracts. `Ocean.svelte.spec.ts` also reads pixels back from `createOcean()`: mostly black, a small share of white and gray, repeatable for one step, and different between steps.
14. Playwright opens `/` at 390×844, 768×1024, 1440×900, and 3440×1440 and asserts title, heading, both canvas sizes, the ocean grid size, 3px white border, black fill, and no document scroll. Two ocean cases compare screenshots of a stage corner: it changes over time, and it holds still but stays visible with reduced motion. A separate e2e case asserts head tags and that `/favicon.ico`, `/favicon.svg`, `/apple-touch-icon.png`, and `/site.webmanifest` return 200.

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
  ocean/
    Ocean.svelte                 # sizing, step timer, motion gates
    Ocean.svelte.spec.ts         # component: canvas grid + rendered pixels
    grid.ts                      # grid size, scroll offsets, noise tile
    grid.spec.ts                 # Vitest unit
    renderer.ts                  # createOcean: WebGL2 shaders and draw
  wordmark/
    Wordmark.svelte              # h1 + canvas {@attach}
    Wordmark.svelte.spec.ts      # component: heading + canvas
    fit.ts                       # dpr, camera distance, antialias gate
    fit.spec.ts                  # Vitest unit
    scene.ts                     # createWordmark / dispose
```

### Library

```
src/lib/
  meta.ts                                    # SITE_TITLE used by this page’s <title>
  motion.ts                                  # shouldAnimate, shared by ocean and wordmark
  motion.spec.ts                             # Vitest unit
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

### `motion.ts` (`src/lib/motion.ts`)

- **`shouldAnimate(prefersReducedMotion, documentHidden)`** — true only when both are false.

### `grid.ts` (`src/routes/ocean/grid.ts`)

- **`OCEAN_PIXEL_SIZE`** — `4`. CSS pixels per ocean pixel, in both directions.
- **`OCEAN_STEPS_PER_SECOND`** — `8`.
- **`gridSize(cssWidth, cssHeight)`** — columns and rows, rounded up so the canvas always covers the stage. Unusable sizes return `0 × 0`.
- **`scrollOffsets(step)`** — texture offsets for the two layers, wrapped to the tile so they never grow. The near layer moves by whole cells; the far layer moves by fractions the other way, which is what makes crests form and break up.
- **`createNoiseTile(seed)`** — a seeded, seamless 128×128 RGBA tile, stretched horizontally. Red is wave height, green is the height one row up, blue is a shifted height with random speckle for foam.

### `createOcean` (`src/routes/ocean/renderer.ts`)

- Returns `{ resize, draw, dispose }`, or `null` when WebGL2 is unavailable or the program does not link.
- One triangle covers the canvas. The vertex shader computes both texture coordinates; the fragment shader takes two samples and adds them.
- A crest is drawn where the height passes `CREST_THRESHOLD` but the row above does not, so only the thin upper edge of each swell is white. Foam is drawn where the speckled height passes `FOAM_THRESHOLD`. Everything else is black.
- `FAR_SCALE` (0.73) samples the second layer at a different scale so the 128-cell tile does not visibly repeat.
- Context options: no antialias, depth, or stencil, and `powerPreference: 'low-power'`. The shader writes alpha 1.

### `Ocean` (`src/routes/ocean/Ocean.svelte`)

- No props. `attachOcean` runs on the `[data-ocean]` wrapper.
- The canvas CSS size is an exact multiple of `OCEAN_PIXEL_SIZE`; the wrapper clips the overhang.
- The step counter only advances while the timer runs, so a hidden tab resumes where it stopped.

### `fit.ts` (`src/routes/wordmark/fit.ts`)

- **`WORDMARK_TEXT`** — `'krampus.'`
- **`capPixelRatio(devicePixelRatio, cssWidth, cssHeight)`** — `Math.min(dpr, 2)`, then drop toward `sqrt(PIXEL_BUDGET / area)` when CSS pixels × dpr² would exceed 8e6. Empty size returns `1`.
- **`cameraDistance(boundsWidth, boundsHeight, boundsDepth, aspect)`** — perspective distance so a Y-spin of the bounding box plus `FIT_MARGIN` (1.3) stays in view. Adds `boundsDepth` so extrusion does not clip the near plane.
- **`shouldAntialias(pixelRatio)`** — true at 1× or below.
- **`centerOffset(min, max)`** — `-(min + max) / 2`, the translation that puts a bounding-box axis on the origin so Y-spin pivots on the wordmark midpoint instead of the leading glyph.

### `createWordmark` (`src/routes/wordmark/scene.ts`)

- Parse the vendored font; `font.generateShapes(WORDMARK_TEXT, 1)`.
- Front face: `ShapeGeometry` mesh, white `MeshBasicMaterial` with `FrontSide` only — the back of the letters is not filled.
- Extrusion: `LineSegments` from front contour, back contour, and depth struts (`LineBasicMaterial` white). No filled side or back faces.
- Fill and stroke geometries are translated with `centerOffset()` so the group origin is the glyph bounding-box midpoint. The group stays at `(0, 0, 0)` and rotates on Y around that center; the camera looks at the origin.
- `WebGLRenderer` on the given canvas: `alpha: true` with a transparent clear color and no scene background so the ocean shows through, `powerPreference: 'low-power'`, antialias only when `shouldAntialias` of the initial ratio is true.
- `matchMedia('(prefers-reduced-motion: reduce)')` and `visibilitychange` drive `shouldAnimate`.
- `ResizeObserver` updates `setPixelRatio`, `setSize`, `camera.aspect`, `camera.position.z`, and `camera.far`.
- Returns `{ dispose }`.

### `Wordmark` (`src/routes/wordmark/Wordmark.svelte`)

- No props.
- Heading is the accessible name and no-JS fallback. Canvas is stacked on top (`aria-hidden="true"`). The heading gets `opacity: 0` when `sceneReady` is true, because the transparent canvas no longer covers it.
- `attachWordmark` ignores a late `createWordmark` if the canvas already tore down.

### Home page (`src/routes/+page.svelte`)

- No script state beyond importing `Ocean` and `Wordmark`. Order matters: the ocean comes first.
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
    `-- / ----> +page.svelte ----> ocean/Ocean.svelte, wordmark/Wordmark.svelte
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
3. Both canvases are decorative. The `h1` remains in the accessibility tree at `opacity: 0`.

---

## Extension Points

This page is meant to be deleted or replaced when the portfolio design exists. Do not grow Wordmark or Ocean into a shared `#lib` primitive unless a later design actually reuses it.

### Contracts to honour

| Kind | Values / pattern | Where enforced |
|------|------------------|----------------|
| route | `/` | `src/routes/+page.svelte` |
| copy | `WORDMARK_TEXT` (`krampus.`) | `src/routes/wordmark/fit.ts` |
| test suffix | `*.spec.ts` / `*.svelte.spec.ts` / `*.e2e.ts` | `.cursor/rules/test.mdc` |

### Recipe: Replace the placeholder

1. Implement the Home artboards in [DESIGN.md](./DESIGN.md) (`design/krampus-design.fig`). Do not invent a layout that is not on the fig.
2. Remove `src/routes/wordmark/`. Keep `src/routes/ocean/` and lift it to the shared layout as a fixed full-viewport background on Home and 404. Keep `src/lib/motion.ts` while the ocean uses it. Swap `src/routes/+page.svelte` for the real home. Add `src/routes/+error.svelte` from the 404 artboards (menubar + centered 404 + BACK TO HOME, no Window). Cap content at 1440. Pin the menubar.
3. Lift the viewport lock in `layout.css` — the designed home scrolls. Document the choice in [SITE.md](./SITE.md).
4. Remove `helvetiker_regular.typeface.json` if nothing else uses it.
5. Rewrite this document (or replace it with the new Page doc) and update the catalog.

### Recipe: Tune the ocean

1. Crest density: `CREST_THRESHOLD` in `renderer.ts`. Higher means fewer crests. Foam: `FOAM_THRESHOLD` and `FOAM_BRIGHTNESS`.
2. Wave shape: `SWELL_COLUMNS` / `SWELL_ROWS` in `grid.ts`. Fewer columns give longer crests.
3. Speed: `NEAR_DRIFT` / `FAR_DRIFT`, in cells per step. Prefer these over raising `OCEAN_STEPS_PER_SECOND`, which costs more draws.
4. Pixel size: `OCEAN_PIXEL_SIZE`. Halving it makes four times as many pixels.
5. Check the wordmark stays readable at 390px wide, then run `yarn test:unit` and `yarn test:e2e`.

### Recipe: Remove the ocean

1. Delete `src/routes/ocean/` and the `Ocean` import and tag in `src/routes/+page.svelte`. The stage is still black.
2. Remove the ocean assertions and cases from `src/routes/+page.svelte.spec.ts` and `src/routes/page.svelte.e2e.ts`.
3. The transparent wordmark canvas can stay as it is.

### Recipe: Change the wordmark copy or spin

1. Edit `WORDMARK_TEXT` or `SPIN_RADIANS_PER_SECOND` in `fit.ts`.
2. Update heading assertions in the component and e2e tests.
3. Verify: `yarn test:unit` and `yarn test:e2e`.

---

## Known Limitations and TODOs

### Placeholder, not the portfolio

`/` is a holding pattern. Portfolio windows (brief, companies, overview, contact) are designed in [DESIGN.md](./DESIGN.md) and not yet in `src/`.

### Helvetiker, not a brand typeface

The font is the Three.js example face, vendored because npm `three` no longer ships `examples/fonts`. It is not a design-system choice.

### One-pixel stroke

`LineBasicMaterial` is 1 CSS/device pixel on most GPUs (WebGL line width is not widely supported). The extrusion reads as a wireframe, not a thick stroke.

### Viewport lock is global

`overflow: hidden` on `html, body` will clip any future scrolling page until the layout CSS is changed. See [SITE.md](./SITE.md).

### Ocean is designed, still placeholder-only in `src/`

The fig adopts the ocean as the global desktop on Home and 404 ([DESIGN.md](./DESIGN.md)). This route still mounts it only behind the wordmark. A later implementation pass lifts it to the layout.

### Ocean cost

Measured on an Apple M1 in Chromium (three 8-second runs per build, before and after the ocean and the transparent wordmark canvas): 60 fps in every run at 1440×900 @2x and 3440×1440 @1x. CPU time rose by about 4ms per second on the main thread and 9ms per second in the GPU process at 1440×900, and by about 2ms and 6ms at 3440×1440. GPU execution time was not measured. With software rendering (no GPU), 3440×1440 went from about 20 to 19 fps. The ocean adds about 1.9KB of gzipped JavaScript.

### Two WebGL contexts

The ocean and the wordmark each own a context. There is no restore handler: if the browser drops the ocean’s context, the background is lost until reload.

### Uneven pixels at fractional scaling

Browser zoom or a fractional `devicePixelRatio` can make some ocean pixels slightly larger than others.

### Three.js chunk size

The dynamically imported scene still pulls a large `three` chunk. Acceptable for a single-page placeholder; do not add postprocessing or extra addons without revisiting this.

---

## Glossary

| Term | Definition |
|------|------------|
| **`{@attach}`** | Svelte 5 attachment that runs when the canvas mounts and returns a dispose function |
| **crest** | Thin white upper edge of a swell in the ocean background |
| **`createOcean()`** | Browser-only WebGL2 factory in `ocean/renderer.ts` |
| **extrusion stroke** | Front/back glyph contours plus depth struts drawn with `LineSegments`, not filled side faces |
| **`createWordmark()`** | Browser-only scene factory in `scene.ts` |
| **fit** | Pure sizing helpers in `fit.ts` (dpr cap, camera distance, antialias gate) |
| **noise tile** | Seamless 128×128 texture generated at startup by `createNoiseTile()` |
| **placeholder** | Temporary `/` UI until the real portfolio design exists |
| **step** | One advance of the ocean animation; eight per second |
| **Wordmark** | Route-local component that owns the heading and Three.js canvas |
