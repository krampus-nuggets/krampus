# Krampus Design

Design source of truth for the portfolio that will replace the Three.js placeholder: OpenPencil board and fig files in `design/`, the aesthetic contract, and the workflow agents must follow before changing `src/` UI.

End-to-end documentation for the Krampus design process and OpenPencil files in `design/`.

---

## Related Systems

| Relationship | System | Mechanism | Notes / doc |
|--------------|--------|-----------|-------------|
| `downstream` | SvelteKit app | Future implementation of artboards | [SITE.md](./SITE.md). Do not invent screens in `src/` that are not on the fig. |
| `downstream` | Home placeholder | `/` until the fig is implemented | [HOME.md](./HOME.md) |
| `consumes` | OpenPencil | MCP in `.cursor/mcp.json`, CLI | `open_document`, `render`, `import_web_page`, `import_mermaid`, `create_spec`, `lint`, `save_document` |
| `consumes` | Legacy portfolio | Content and monotone UI language | `https://brandonwma.com/` imported on the board |
| `consumes` | TypeSafe AI | Window OS chrome (not palette or nav) | `https://typesafe.ai/` imported on the board |
| `must-not-affect` | Placeholder tests and overflow lock | `src/routes` until a later implementation | Design files only in this phase |

Repo layout is [BASE.md](./BASE.md).

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Data Flow](#data-flow)
4. [Directory Structure](#directory-structure)
5. [Implementation Modules](#implementation-modules)
6. [Routing](#routing)
7. [External Integrations](#external-integrations)
8. [Cross-Cutting Concerns](#cross-cutting-concerns)
9. [Extension Points](#extension-points)
10. [Known Limitations and TODOs](#known-limitations-and-todos)
11. [Glossary](#glossary)

---

## Overview

### Actors

| Actor | Type | Role |
|-------|------|------|
| Author | human | Owns aesthetic decisions; reviews the OpenPencil canvas |
| Agent | system | Opens `design/` stubs, boards IA, draws screens, updates this document |
| OpenPencil | system | Board (`.jam`) and design (`.fig`) editor via MCP |
| Visitor | human | Will see the implemented `/` and 404 after a later `src/` change |

### End-to-end narrative

A design change starts in OpenPencil. The board [`design/krampus-board.jam`](../design/krampus-board.jam) holds imported references, direction stickies, the home IA flowchart, and an on-canvas spec. The fig [`design/krampus-design.fig`](../design/krampus-design.fig) holds Color / Space / Type variables, `Window` / `InverseLabel` / `LogoTile` / `ListCard` components, Home artboards at 390 / 768 / 1440, and 404 artboards at 390 / 1440. After save, this document is updated if tokens, IA, or screens changed. Only then may `src/` implement those artboards. The live site still shows the placeholder on `/`.

### In scope / out of scope

| In scope | Out of scope |
|----------|----------------|
| `design/krampus-board.jam` and `design/krampus-design.fig` | Replacing [`src/routes/+page.svelte`](../src/routes/+page.svelte) or adding `+error.svelte` |
| Aesthetic contract, tokens, components, Home and 404 artboards | Unlocking `overflow: hidden` in [`src/routes/layout.css`](../src/routes/layout.css) |
| OpenPencil workflow and Cursor rule [`.cursor/rules/design.mdc`](../.cursor/rules/design.mdc) | TypeSafe pink, watercolor, top nav, or marketing modules |
| | Citing `temp/` — [BASE.md](./BASE.md) |

### Technology stack

| Layer | Technology | Version / notes |
|-------|-----------|-----------------|
| Board | OpenPencil `.jam` | FigJam-style sections, stickies, mermaid, web imports |
| Design | OpenPencil `.fig` | Variables, components, slots, artboards |
| Authoring | Design JSX `render` | `get_authoring_reference` before JSX |
| Type | Futura, JetBrains Mono | Display vs chrome; listed via `list_available_fonts` |
| MCP | `.cursor/mcp.json` `open-pencil` | `npx -y @open-pencil/mcp` |

### Key constraints

- `__docs` is the source of truth. Do not add comments in source when a later implementation lands.
- Visual/UI changes start in OpenPencil. Board first for IA and direction; fig for tokens, components, and screens.
- Theme is monotone: black, white, gray on chrome. No brand accent. Photography and company marks may keep color inside windows.
- No in-site navigation. `/` is a scrolling SPA. The only other surface is 404, matching the same OS chrome.
- Save back to the existing stub paths. Do not create parallel `design/` filenames.
- `agent_name` is `Krampus` on every OpenPencil MCP call in this repo.

---

## Architecture

```
Author / Agent
    |
    | open_document design/krampus-board.jam
    |
    v
Board (IA, references, decisions)
    |
    | open_document design/krampus-design.fig
    |
    v
Fig
    |-- Foundation   Color / Space / Type + token board
    |-- Components   Window, InverseLabel, LogoTile, ListCard
    |-- Home         390 / 768 / 1440 scrolling artboards
    `-- 404          390 / 1440
    |
    | save_document
    | update __docs/DESIGN.md
    |
    v
Later: src/routes (SITE.md) — not this phase
```

### Board (`design/krampus-board.jam`)

FigJam board. Sections: **References** (live imports of brandonwma.com and typesafe.ai at 1440), **Direction** (steal / reject stickies and monotone swatches), **Information architecture** (mermaid of home window clusters plus a 404 error-route node). An on-canvas spec repeats the decisions so the board is readable without this file.

### Fig (`design/krampus-design.fig`)

Design file. **Foundation** defines collections `Color`, `Space`, and `Type` and a token board. **Components** holds main components; `Window` has a `Body` slot. **Home** and **404** instance those components. An empty **Page 1** is leftover from the stub.

### Cursor rule (`.cursor/rules/design.mdc`)

Always-apply. Points here. Blocks inventing `src/` screens that are not on the fig.

---

## Data Flow

### 1. Open stubs

1. `list_documents` / `list_recent_documents`. Files: `design/krampus-board.jam`, `design/krampus-design.fig`.
2. `open_document { path }` inside the MCP root. Pass `document_id` and `page_id` after that. `agent_name`: `Krampus`.

### 2. Board

3. Import references with `import_web_page` (running app only): `https://brandonwma.com/`, `https://typesafe.ai/`, width 1440.
4. Direction stickies: take TypeSafe window OS; keep legacy inverse labels, lists, logo tiles, portrait, mail, GitHub; reject pink, nav, nebula.
5. `import_mermaid` for home window order: menubar → hero → brief → companies → overview → contact. 404 is an error route, not in-page nav.
6. `create_spec` for the decision list. `arrange` `pack`. `save_document` to the same `.jam` path.

### 3. Fig

7. `get_authoring_reference` and `list_available_fonts` before `render`.
8. Bind paint and spacing through `defineVars` / `designVar('Color', …)`, not one-off hex on new work.
9. `render` components, then artboards. `create_slot` on `Window` / `Body`.
10. `export_image` of changed artboards. `lint` (`recommended`, then `accessibility`). `save_document` to the same `.fig` path.

### 4. Docs then code

11. Update this document if tokens, IA, or screens changed. Catalog stays in [README.md](./README.md).
12. Implementation in `src/` is a later change. Call codegen guidance from the connected OpenPencil version only after the fig matches. Tests still follow `.cursor/rules/test.mdc`.

---

## Directory Structure

### Design files

```
design/
  krampus-board.jam     # IA, imported sites, direction, on-canvas spec
  krampus-design.fig    # tokens, components, Home, 404
```

### Cursor

```
.cursor/mcp.json            # open-pencil MCP
.cursor/rules/design.mdc    # always-apply design flow
.agents/skills/open-pencil/ # OpenPencil skill and references
```

### Modified Existing Files

| File | Change |
|------|--------|
| `__docs/README.md` | Catalog row and Design kind |
| `.cursor/rules/docs.mdc` | Design kind |
| `__docs/BASE.md` | `design/` in the layout tree |
| `__docs/SITE.md` | Related systems and design-phase TODOs |
| `__docs/HOME.md` | Replace-placeholder recipe points here |
| `README.md` | Layout and docs index |
| `AGENTS.md` | Design pointer |
| `.cursor/rules/base.mdc` | `design/` surface |

### Related Files Outside This Tree

| File / system | Role |
|---------------|------|
| [BASE.md](./BASE.md) | Repo layout |
| [SITE.md](./SITE.md) | Application still ships the placeholder |
| [HOME.md](./HOME.md) | Placeholder `/` until implementation |
| `.cursor/rules/test.mdc` | Tests when `src/` changes |

---

## Implementation Modules

### Aesthetic contract

- **Take from TypeSafe:** overlapping 1px windows, black title bars, inverse chips, dark “OS desktop”, sharp corners (`rounded` 0), JetBrains Mono chrome.
- **Keep from legacy:** inverted labels, dashed-rule energy as inverse chips, numbered list cards, logo tiles, portrait slot, mail and GitHub in the menubar (not a page nav).
- **Reject:** TypeSafe pink / watercolor / nav / cookie chrome / marketing copy; legacy purple nebula; any accent color on chrome.
- **Photography:** company marks and portrait may keep original color **inside** windows. Desktop, type, borders, and title bars stay gray/black/white.

### Variables (`design/krampus-design.fig` Foundation)

Collections:

| Collection | Names | Notes |
|------------|-------|-------|
| `Color` | `bg` `#111111`, `surface` `#FFFFFF`, `ink` `#111111`, `muted` `#6B6B6B`, `inverse` `#FFFFFF`, `inverseBg` `#000000`, `hairline` `#000000`, `desktop` `#1A1A1A`, `titleBar` `#000000` | Bind with `designVar('Color', name)` |
| `Space` | `xs` 4, `sm` 8, `md` 16, `lg` 24, `xl` 40, `titleBar` 28, `hairline` 1 | FLOAT |
| `Type` | `chrome` 12, `body` 14, `label` 16, `heading` 24, `display` 48 | FLOAT; Futura for display/heading, JetBrains Mono for the rest |

On-canvas `create_spec` with `design_system: true` on Foundation lists tokens. That canvas spec is not this document.

### Components (`design/krampus-design.fig` Components)

| Component | Role | Properties |
|-----------|------|------------|
| `Window` | 1px hairline frame, black title bar, square close chip | TEXT `Title` (default `Untitled`). Slot `Body`. |
| `InverseLabel` | Black chip, white Futura | TEXT `Label` |
| `LogoTile` | 160² white tile, 4px white stroke on dark desktop | TEXT `Name` |
| `ListCard` | Inverse heading chip + mono list | TEXT `Heading`, TEXT `Items`. Author list lines as `Paragraph list="ordered"` or `update_node` with a real newline. A `\n` inside a `render` JSX string is stored as the two characters `\` and `n` and shows on the canvas. |

`Window` close is decorative chrome (10px). Accessibility lint flags it as a small touch target; do not enlarge it to 44px — it would break the 28px title bar.

### Artboards

| Page | Frame | Size | Notes |
|------|-------|------|-------|
| Home | `Home / 1440` | 1440 × hug | Overlapping hero windows, three overview columns |
| Home | `Home / 768` | 768 × hug | Stacked windows |
| Home | `Home / 390` | 390 × hug | Single column; fewer logo tiles |
| 404 | `404 / 1440` | 1440 × 900 | Centered `404` window, `BACK TO HOME` |
| 404 | `404 / 390` | 390 × 844 | Same chrome |

Menubar: `krampus.` inverse label plus GitHub / mail icons. Not a route nav.

Home content windows: `hero.txt`, `portrait.pic` (placeholder fill until photography is placed), `status`, `brief.txt`, `clients.dir`, `stack.lst` / `experience.lst` / `roles.lst`, `mail.sh`. Contact copy in `mail.sh` is `info@wemakeart.co.za`.

---

## Routing

Routing style: designed surfaces, not yet SvelteKit routes beyond the placeholder.
Entry: `/`
Defined in: fig pages **Home** and **404**; future files `src/routes/+page.svelte` and `src/routes/+error.svelte`

### Route flow

```
Visitor
    |
    |-- /  --> scrolling home (all windows)
    `-- unknown path --> 404 window --> BACK TO HOME --> /
```

### Route table

| Path | Designed as | Load / actions | Purpose |
|------|-------------|----------------|---------|
| `/` | Home 390 / 768 / 1440 | — | Entire portfolio |
| unmatched | 404 390 / 1440 | — | Same OS chrome; adapter-static already uses `fallback: '404.html'` |

### Page data contract

No load functions. Copy is authored on the fig (legacy portfolio content).

---

## External Integrations

### OpenPencil (`.cursor/mcp.json`)

| Name / operation | Variables / params | Purpose |
|------------------|--------------------|---------|
| `open_document` | `path` under MCP root | Open the stubs, never new filenames |
| `import_web_page` | `url`, `width` 1440 | Board references (app mode) |
| `import_mermaid` | flowchart source | IA on the board |
| `create_spec` | markdown; `design_system` on Foundation | Decisions and tokens |
| `render` | design JSX | Components and artboards |
| `lint` / `lint_fix` | `recommended`, `accessibility` | After visual edits |
| `export_image` | artboard ids | Visual check |
| `save_document` | same stub `path` | Persist |

---

## Cross-Cutting Concerns

File: `design/krampus-design.fig` variables and `.cursor/rules/design.mdc`

1. Monotone chrome only. Bind new fills to `Color`.
2. Sharp corners. Do not introduce radius tokens other than 0.
3. Futura for display; JetBrains Mono for chrome, lists, and body.
4. Home scrolls. 404 is a viewport-sized desktop with one window.
5. Implementation must lift the placeholder overflow lock in `layout.css` when `/` is replaced. Document that in [SITE.md](./SITE.md) at that time.

---

## Extension Points

This subject absorbs new screens and components in the fig, then in `src/`. The hard parts are the shared `Window` chrome and the no-nav SPA rule.

### Contracts to honour

| Kind | Values / pattern | Where enforced |
|------|------------------|----------------|
| files | `design/krampus-board.jam`, `design/krampus-design.fig` | This document, `design.mdc` |
| theme | black / white / gray chrome | `Color` collection |
| routes | `/` and 404 only | Board IA, fig pages |
| breakpoints | 390, 768, 1440 | Home artboards; e2e sizes in `src/routes/page.svelte.e2e.ts` |
| `agent_name` | `Krampus` | OpenPencil MCP calls |

### Recipe: Change a screen

1. Open `design/krampus-design.fig`. Edit the matching artboard with `render` `replace_id` or instance properties.
2. `export_image` the artboard. `lint`. `save_document` to the same path.
3. Update this document if IA or tokens changed.
4. **Do not** restyle `src/` first. **Do not** add a new route.

### Recipe: Add a component

1. Draw it on **Components**. Prefer `Component` + properties over detached frames.
2. Instance it on Home / 404. Reuse `Window` for any new container.
3. **Do not** duplicate chrome as one-off frames on an artboard.
4. Verify: `export_image`, `lint`.

### Recipe: Add a breakpoint

1. Add an artboard on **Home** or **404** using the same components. Match Playwright sizes when possible (`390×844`, `768×1024`, `1440×900`; ultrawide 3440 is optional).
2. `arrange` the page (`row` or `pack`).
3. **Do not** invent a width that the fig does not show.

### Recipe: Start implementation

1. Confirm the fig matches the board IA.
2. Ask the connected OpenPencil version for codegen guidance, then implement in Svelte 5 under `src/routes` / `src/lib` per [BASE.md](./BASE.md).
3. Lift the overflow lock. Add `src/routes/+error.svelte` for 404.
4. Rewrite [HOME.md](./HOME.md). Tests: `.cursor/rules/test.mdc`.
5. **Do not** keep the spinning wordmark unless the fig still shows it (it does not).

---

## Known Limitations and TODOs

### Placeholder still ships

`/` is still the Three.js wordmark. This document does not authorize replacing it.

### Ocean background is a placeholder experiment

`/` also draws a pixelated black ocean behind the wordmark (`src/routes/ocean/`, [HOME.md](./HOME.md)). It was built directly in `src/` as a proof of concept and is not on the board or the fig. It is not approved for the designed Home. To adopt it, add it to the board as a direction, draw it on the Home artboards, then implement it from the fig.

### Portrait and logos are placeholders

`portrait.pic` is a labeled fill. `LogoTile` instances use names, not brand artwork. Place photography and marks inside windows in a later design pass.

### Empty Page 1

The fig stub’s **Page 1** is unused. Foundation / Components / Home / 404 are the real pages.

### Decorative close chip fails accessibility lint

`Window` / `Close` is 10×10px chrome, not a control. Do not pad it to 44px.

### Halftone is implied, not dotted

TypeSafe’s dotted desktop is a solid `desktop` `#1A1A1A` here. A true halftone pattern can be added without changing the token name.

---

## Glossary

| Term | Definition |
|------|------------|
| **Board** | `design/krampus-board.jam` — IA, references, decisions |
| **Fig** | `design/krampus-design.fig` — tokens, components, screens |
| **Inverse label** | Black rectangle, white Futura, used as a section chip |
| **Monotone** | Black, white, and gray on chrome; no accent color |
| **OpenPencil** | Design editor; MCP server `open-pencil` |
| **OS desktop** | Dark field that holds overlapping windows |
| **Placeholder** | Current `/` UI in [HOME.md](./HOME.md) |
| **Window** | 1px-bordered frame with a black title bar |
