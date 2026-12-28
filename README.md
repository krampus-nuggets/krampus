<!-- HEADER -->
<p align="center">
    <a
        target="_blank"
        rel="noopener noreferrer"
        href="https://en.wikipedia.org/wiki/Krampus"
    >
        <img
            alt="krampus-header"
            width="250px"
            src="https://res.cloudinary.com/wemakeart/image/upload/v1798402845/github-projects/krampus/uga-buga-krampus-1024x1024_brwdkx.png"
        >
    </a>
</p>

# Krampus

Krampus is a personal developer portfolio built with SvelteKit. The site is a single TypeScript app: Svelte 5 (runes), Tailwind CSS, Vitest, and Playwright. The package manager is Yarn.

## Layout

```txt
krampus
├─ src/
│  ├─ routes/          # pages and layouts
│  └─ lib/             # shared modules and components (#lib)
├─ design/             # OpenPencil board and fig
├─ __docs/             # project documentation
├─ .github/            # GitHub Actions (Pages CI and deploy)
└─ .cursor/            # MCP config and project rules
```

| Path | Role |
|------|------|
| `src/routes` | SvelteKit pages and layouts |
| `src/lib` | Shared UI and modules, imported as `#lib` |
| `design/` | OpenPencil board (`krampus-board.jam`) and fig (`krampus-design.fig`) |
| `__docs` | End-to-end documentation |
| `.github` | GitHub Actions for Pages CI and deploy |
| `.cursor` | MCP servers and Cursor rules |

Where new code belongs is documented in [`__docs/BASE.md`](__docs/BASE.md).

## Docs index

| Document | What it covers |
|----------|----------------|
| [`__docs/README.md`](__docs/README.md) | Catalog of every doc and how to add one |
| [`__docs/BASE.md`](__docs/BASE.md) | Repo layout and where code belongs |
| [`__docs/SITE.md`](__docs/SITE.md) | The SvelteKit application |
| [`__docs/HOME.md`](__docs/HOME.md) | Placeholder home (`/`) |
| [`__docs/DESIGN.md`](__docs/DESIGN.md) | OpenPencil design process, ocean desktop, Home and 404 artboards |

## Getting started

From the repo root, with Yarn:

```bash
yarn install
yarn dev --open
```

## Commands

| Command | Purpose |
|---------|---------|
| `yarn dev` | Start the Vite development server |
| `yarn build` | Create a production build |
| `yarn preview` | Preview the production build |
| `yarn check` | `svelte-kit sync` then `svelte-check` |
| `yarn test:unit` | Vitest unit and component tests |
| `yarn test:e2e` | Install Playwright browsers, then run e2e tests |
| `yarn test` | Unit tests (`--run`) then e2e tests |

The site is a static GitHub Pages project at `https://krampus-nuggets.github.io/krampus/`. CI in `.github/workflows/pages.yml` runs typecheck, unit/component tests, and Playwright in parallel on same-repo PRs from `dev` into `main`, then builds. Merge to `main` publishes the Pages artifact. See [`__docs/SITE.md`](__docs/SITE.md) (Deployment).
