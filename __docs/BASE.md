# Krampus Project

Repo layout and where code belongs for Krampus, a single SvelteKit developer portfolio. The application itself is documented in [`SITE.md`](./SITE.md). Design files and process are [`DESIGN.md`](./DESIGN.md).

Krampus is one TypeScript app, not a monorepo. The package manager is Yarn. Svelte 5 runes are forced for project files in [`vite.config.ts`](../vite.config.ts).

## Layout

```txt
krampus
├─ src/
│  ├─ app.html              # HTML shell
│  ├─ app.d.ts              # App namespace types
│  ├─ lib/
│  │  ├─ index.ts           # #lib barrel
│  │  ├─ meta.ts            # site name, title, description, URL helpers
│  │  ├─ motion.ts          # reduced-motion and hidden-tab gate
│  │  └─ assets/            # vendored typeface
│  └─ routes/
│     ├─ +layout.ts         # prerender, trailingSlash
│     ├─ +layout.svelte     # root layout
│     ├─ layout.css         # Tailwind entry + viewport lock
│     ├─ +page.svelte       # home
│     ├─ ocean/             # route-local ocean background (placeholder)
│     └─ wordmark/          # route-local 3D wordmark (placeholder)
├─ static/                  # unhashed public files (robots, favicons, webmanifest)
├─ design/                  # OpenPencil board and fig (DESIGN.md)
├─ __docs/                  # project documentation
├─ .github/workflows/       # GitHub Actions (Pages CI and deploy)
├─ .cursor/
│  ├─ mcp.json              # MCP servers
│  └─ rules/                # Cursor rules
├─ package.json
├─ vite.config.ts           # Vite, SvelteKit adapter, Vitest projects
├─ playwright.config.ts     # Playwright e2e
├─ tsconfig.json
├─ README.md
└─ AGENTS.md
```

| Path | Role |
|------|------|
| `src/routes` | Pages, layouts, and route-local components. File-based routing. |
| `src/lib` | Shared UI and modules. Imported as `#lib` / `#lib/*` (see `package.json` `imports`). SvelteKit `$lib` also exists; prefer `#lib`. |
| `src/app.html` | Document shell. `%sveltekit.head%` and `%sveltekit.body%`. |
| `src/app.d.ts` | `App` namespace (`Error`, `Locals`, `PageData`, `PageState`, `Platform`). |
| `static/` | Files served at well-known URLs without hashing: `robots.txt`, favicons, `site.webmanifest`. |
| `design/` | OpenPencil stubs: `krampus-board.jam` (IA) and `krampus-design.fig` (screens). [DESIGN.md](./DESIGN.md). |
| `__docs` | End-to-end documentation. Catalog: [`README.md`](./README.md). Template: [`__TEMPLATE.md`](./__TEMPLATE.md). |
| `.github/workflows` | CI and GitHub Pages deploy. [`pages.yml`](../.github/workflows/pages.yml) runs on same-repo `dev` → `main` PRs and on push to `main`. |
| `.cursor/mcp.json` | MCP servers for this project. |
| `.cursor/rules` | Project rules (`base.mdc`, `docs.mdc`, `test.mdc`, `design.mdc`). |
| `README.md` | Overview and getting started only. |
| `AGENTS.md` | Agent notes. Points here and at [`SITE.md`](./SITE.md). |

`temp/` is gitignored local scratch. It is not part of the project. Do not document, cite, or commit it.

## Where code belongs

| Kind of change | Put it here |
|----------------|-------------|
| Page or layout | `src/routes/.../+page.svelte` / `+layout.svelte` |
| Route-local UI used by one page | Next to that route, not in `src/lib` |
| Shared component or module | `src/lib/...`, exported through `#lib` when it is a public entry |
| Well-known public URL (`/favicon.ico`, `/robots.txt`, `/site.webmanifest`) | `static/` |
| SvelteKit server load / form action / API | `+page.server.ts`, `+layout.server.ts`, or `+server.ts` next to the route |
| App-wide types | `src/app.d.ts` |
| Documentation | `__docs/{NAME}.md` from [`__TEMPLATE.md`](./__TEMPLATE.md), plus a catalog row in [`README.md`](./README.md) |
| Visual / UI design | `design/krampus-board.jam` then `design/krampus-design.fig`. See [DESIGN.md](./DESIGN.md). Do not invent screens in `src/` first. |
| Cursor rule | `.cursor/rules/{name}.mdc` |
| Unit test | `*.spec.ts` next to the module |
| Component test | `*.svelte.spec.ts` next to the `.svelte` file |
| E2e test | `*.e2e.ts` next to the page |
| GitHub Actions workflow | `.github/workflows/{name}.yml` |

Do not invent a `packages/` or `infra/` tree. This is one app.

`__docs` is the single source of truth. Do not explain design or behavior in source comments.

## Tests

Tests sit next to the files they cover. Config lives in [`vite.config.ts`](../vite.config.ts) (Vitest projects `server` and `client`) and [`playwright.config.ts`](../playwright.config.ts).

| Layer | File name | Runner | Include |
|-------|-----------|--------|---------|
| Unit | `*.spec.ts` (or `*.test.ts`) | Vitest `server` | `src/**/*.{test,spec}.{js,ts}`, excluding `*.svelte.{test,spec}.*` |
| Component | `*.svelte.spec.ts` | Vitest `client` (browser Playwright) | `src/**/*.svelte.{test,spec}.{js,ts}` |
| E2e | `*.e2e.ts` | Playwright | `**/*.e2e.{ts,js}` |

A new page typically needs all three layers. See `.cursor/rules/test.mdc`.

## Config

| File | Role |
|------|------|
| [`vite.config.ts`](../vite.config.ts) | `enhancedImages`, Tailwind, `sveltekit` with `adapter-static`, `BASE_PATH` / `ORIGIN`, and runes forced for non-`node_modules` files, Vitest `client` / `server` projects |
| [`tsconfig.json`](../tsconfig.json) | Extends `$app/tsconfig`, `strict: true` |
| [`playwright.config.ts`](../playwright.config.ts) | Builds and previews on port 4173 with `ORIGIN=http://localhost:4173`, matches `*.e2e.{ts,js}` |
| [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) | Parallel `check` / `test` / `e2e`, then `build`; `deploy` on push to `main` |
| [`package.json`](../package.json) | Yarn scripts, `#lib` import map, `packageManager` |

## Informative surfaces

| Surface | Purpose |
|---------|---------|
| `__docs` | Source of truth for architecture, behavior, and how to extend the project |
| `design/` | OpenPencil board and fig. [DESIGN.md](./DESIGN.md) |
| `.cursor` | MCP tools and rules agents must follow |
| `README.md` | Baseline overview and commands |
| `AGENTS.md` | Short agent entry point into the docs and rules |

## Commands

| Command | Purpose |
|---------|---------|
| `yarn dev` | Vite development server |
| `yarn build` | Production build |
| `yarn preview` | Preview the production build |
| `yarn check` | `svelte-kit sync` then `svelte-check` |
| `yarn test:unit` | Vitest unit and component tests |
| `yarn test:e2e` | Playwright e2e |
| `yarn test` | Unit (`--run`) then e2e |
