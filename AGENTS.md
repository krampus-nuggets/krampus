# Krampus agent notes

Repo layout and where code belongs are in `__docs/BASE.md`. The SvelteKit application is documented in `__docs/SITE.md`. Design process and OpenPencil files are in `__docs/DESIGN.md`.

New documents copy `__docs/__TEMPLATE.md` and get a catalog row in `__docs/README.md`. See `.cursor/rules/docs.mdc`.

Visual and UI changes start in `design/` (board then fig). Do not invent screens in `src/` that are not on the fig. See `.cursor/rules/design.mdc`.

`temp/` is local scratch. Do not document it, cite it, or commit it. See `.cursor/rules/base.mdc`.

Svelte 5 runes are forced in `vite.config.ts`. Shared UI and modules live in `src/lib` and import as `#lib`. Pages and layouts live in `src/routes`.

`yarn check` typechecks. `yarn test` runs Vitest then Playwright. New work needs unit, component, and e2e coverage. See `.cursor/rules/test.mdc`.

Do not add comments in source. `__docs` is the single source of truth. See `.cursor/rules/base.mdc`.

Cursor MCP is `.cursor/mcp.json`. Project rules are `.cursor/rules/`.
