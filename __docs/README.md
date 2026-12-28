# Krampus documentation

End-to-end documentation for the Krampus portfolio lives in this folder. It is written for engineers and for LLM-assisted work: enough overview, related-system context, and implementation detail (file paths, functions, routes) to extend the subject without guessing.

Repo layout and where code belongs are documented in [`BASE.md`](./BASE.md). Feature documents link that file instead of restating `src/routes` and `src/lib`.

**New documents must follow [`__TEMPLATE.md`](./__TEMPLATE.md).** Copy that file, fill every required section, delete optional H2s that do not apply, rebuild the Table of Contents last, then add a row to the catalog below.

Document kinds:

- **Application** — the SvelteKit site (`src/`)
- **Page** — a route or section (`src/routes/...`)
- **Component** — reusable UI in `src/lib`
- **Library** — shared non-UI module in `src/lib`
- **Integration** — external API or service the site consumes
- **Design** — OpenPencil board/fig process and aesthetic contract (`design/`)

`Project` is reserved for [`BASE.md`](./BASE.md).

## Catalog

| Document | Kind | Role | Primary code roots |
|----------|------|------|--------------------|
| [BASE.md](./BASE.md) | Project | Repo layout and where code belongs | `src/`, `__docs/`, `.cursor/`, `design/` |
| [SITE.md](./SITE.md) | Application | SvelteKit portfolio app (currently a full-viewport 3D placeholder on `/`) | `src/routes`, `src/lib`, `vite.config.ts` |
| [HOME.md](./HOME.md) | Page | Placeholder `/` — black inset frame, pixelated ocean (now the designed desktop), spinning Three.js “krampus.” wordmark | `src/routes/+page.svelte`, `src/routes/ocean/`, `src/routes/wordmark/` |
| [DESIGN.md](./DESIGN.md) | Design | OpenPencil board/fig: ocean desktop, 1440 column, sticky menubar, Home and 404 artboards | `design/` |

## Authoring checklist

1. Copy [`__TEMPLATE.md`](./__TEMPLATE.md) to `__docs/{NAME}.md`.
2. Choose a document kind (`Application`, `Page`, `Component`, `Library`, `Integration`, or `Design`) and set the H1 accordingly.
3. Fill **Related Systems** and **Extension Points** even for small features.
4. Cite file paths, function names, and route or form-action contracts. Link [`BASE.md`](./BASE.md) for repo-wide layout instead of duplicating it.
5. Link sibling docs in this catalog instead of duplicating shared structure.
6. Delete unused optional sections, rebuild the TOC, add a row here.
7. Never cite `temp/`. It is local scratch and is not part of the project.
8. Put explanations in the document, not in source comments.
