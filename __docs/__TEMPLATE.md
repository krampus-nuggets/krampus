# {Name} {Kind}

<!--
HOW TO USE THIS TEMPLATE
========================
This file is the standard for all new Krampus documentation (pages,
components, libraries, integrations, and the site application). Copy it to
`__docs/{NAME}.md`, delete this HOW TO USE comment block from the
copy, fill every required section, delete optional H2s that do not apply, then
rebuild the Table of Contents last.

Repo layout and where code belongs live in `__docs/BASE.md`. Link that file
instead of restating `src/routes` and `src/lib`. When you add a document, also
add a row to `__docs/README.md`.

Document kind and H1
--------------------
Pick one kind and use it as the H1 suffix (or a more specific domain noun if
that is clearer):

- Application  — the SvelteKit site (`src/`)
- Page         — a route or section (`src/routes/...`)
- Component    — reusable UI in `src/lib`
- Library      — shared non-UI module in `src/lib`
- Integration  — external API or service the site consumes
- Design       — OpenPencil board/fig process (`design/`)

Examples: "{Name} Application", "{Name} Page", "{Name} Component",
"{Name} Library", "{Name} Integration".

`Project` is reserved for `BASE.md`. Do not use this template for that file.

Required vs optional
--------------------
REQUIRED in every document:
  H1 + one-sentence positioning, Related Systems, Overview (actors, narrative,
  in/out of scope, key constraints), Architecture, Data Flow, Directory
  Structure, Implementation Modules, Extension Points, Known Limitations and
  TODOs, Glossary.

  Technology Stack (Overview H3) is required for Applications and recommended
  for every other kind.

OPTIONAL — include the H2 only when the subject has that surface. Do not invent
a new H2 name for a concept that already has a canonical slot:

  Svelte runes / stores                 -> State Management
  Content files / CMS / later APIs      -> Data Stores
  SvelteKit route graph                 -> Routing
  Third-party APIs, analytics, forms    -> External Integrations
  Inbound text, webhooks, form fields   -> Input / Event Parsing
  SEO, theming, shared layout behaviour -> Cross-Cutting Concerns
  Status fields on shared records       -> Lifecycle / State Metadata
  Sibling-page / shared-layout guards   -> Isolation and Safety
  Public env / $env / adapter config    -> Resource Bindings and Environment Variables
  +server.ts / form actions             -> API Surface
  A different client that consumes this -> Client Surfaces
  Adapter, host, CDN                    -> Deployment
  Out-of-repo credentials / DNS         -> External Dependencies

Authoring rules (humans and LLMs)
---------------------------------
- Always fill Related Systems, Extension Points, file paths, and route/API
  contracts — even for small features.
- Cite implementation, not just concepts: `{src/path/to/file.ts}` + `functionName()`,
  SvelteKit routes, form actions, load functions, and discriminator fields.
- Link sibling docs instead of duplicating shared structure. Link
  `BASE.md` for workspace layout.
- Do not cite `temp/`. It is local scratch and is not part of the project.
- Do not add comments in source. This document is the source of truth.
- ASCII diagrams are the default. Mermaid is allowed only as a supplement.
- Update this document's TOC last. Remove unused optional entries and renumber.
- HTML comments in each section are the authoring spec. Keep them while drafting;
  they may remain in the committed template copy but should not appear in a
  finished feature doc if they add noise — the filled content is the doc.
-->

<!-- TITLE: Concise H1 that names the subject and its kind (Application / Page / Component / Library / Integration). -->

{One sentence positioning this subject within Krampus. Name the kind, the entry point, the core action, and the user-visible result.}

<!-- SUBTITLE: Keep to a single sentence.
  Application: "End-to-end documentation for the {name} SvelteKit app in `src/`."
  Page: "End-to-end documentation for the {name} route at `src/routes/{path}`."
  Component: "Documentation for the `{Name}` component in `src/lib/{path}`."
  Library: "Documentation for the {name} module exported from `#lib/{path}`."
  Integration: "Documentation for the {name} contract Krampus consumes, and the in-repo caller."
-->

---

## Related Systems

<!-- RELATED SYSTEMS (REQUIRED): Fill this before Architecture. A reader or LLM should know what this talks to, what it shares, and what it must not break — without scrolling into implementation.
  Relationship values: `upstream` | `downstream` | `sibling` | `shared` | `consumes` | `must-not-affect`.
  Mechanism: route, load function, form action, import, layout, env, third-party API.
  When a sibling `__docs` file exists, link it instead of duplicating that system's internals.
  Repo-wide layout is `BASE.md` — do not list `src/routes` or `src/lib` as a system.
  Examples:
    A page -> sibling page via the root layout. Link `[NAME.md](./NAME.md)`.
    An application -> consumes an integration owned by an Integration doc.
    A library -> consumed by pages via `#lib/{path}`.
    must-not-affect -> another page's route, load, or shared layout slot. Name the guard.
-->

| Relationship | System | Mechanism | Notes / doc |
|--------------|--------|-----------|-------------|
| `{upstream}` | `{Producer / page / layout}` | `{route, load, or import}` | {How this subject is reached} |
| `{downstream}` | `{Consumer / page / UI}` | `{navigation, form result, import}` | {What happens after the core action} |
| `{sibling}` | `{Related feature}` | `{Shared layout / component / module}` | {Link: `[NAME.md](./NAME.md)`} |
| `{shared}` | `{Resource}` | `{layout, CSS, `#lib` module}` | {What keeps traffic or UI apart} |
| `{consumes}` | `{External or internal API}` | `{fetch / SDK / form}` | {Caller module that points at it} |
| `{must-not-affect}` | `{Existing page or layout}` | `{Guard: route / slot / import}` | {What would break if the guard failed} |

---

## Table of Contents

<!-- TABLE OF CONTENTS: Numbered markdown anchor links matching every H2 in this document. Related Systems sits above the TOC on purpose.
  Canonical order (delete unused optional H2s, then renumber):
  1 Overview
  2 Architecture
  3 Data Flow
  4 Directory Structure
  5 Implementation Modules
  6 State Management                           [optional]
  7 Data Stores                                [optional]
  8 Routing                                    [optional]
  9 External Integrations                      [optional]
  10 Input / Event Parsing                     [optional]
  11 Cross-Cutting Concerns                    [optional]
  12 Lifecycle / State Metadata                [optional]
  13 Isolation and Safety                      [optional]
  14 Resource Bindings and Environment Variables [optional]
  15 API Surface                               [optional]
  16 Client Surfaces                           [optional]
  17 Deployment                                [optional]
  18 External Dependencies                     [optional]
  19 Extension Points
  20 Known Limitations and TODOs
  21 Glossary
  Update this section last after all other sections are finalized.
-->

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Data Flow](#data-flow)
4. [Directory Structure](#directory-structure)
5. [Implementation Modules](#implementation-modules)
6. [State Management](#state-management)
7. [Data Stores](#data-stores)
8. [Routing](#routing)
9. [External Integrations](#external-integrations)
10. [Input / Event Parsing](#input--event-parsing)
11. [Cross-Cutting Concerns](#cross-cutting-concerns)
12. [Lifecycle / State Metadata](#lifecycle--state-metadata)
13. [Isolation and Safety](#isolation-and-safety)
14. [Resource Bindings and Environment Variables](#resource-bindings-and-environment-variables)
15. [API Surface](#api-surface)
16. [Client Surfaces](#client-surfaces)
17. [Deployment](#deployment)
18. [External Dependencies](#external-dependencies)
19. [Extension Points](#extension-points)
20. [Known Limitations and TODOs](#known-limitations-and-todos)
21. [Glossary](#glossary)

---

## Overview

<!-- OVERVIEW (REQUIRED): A reader unfamiliar with the codebase should understand who is involved, what starts the process, what processing occurs, what is in/out of scope, and what the final user-visible result is. -->

### Actors

<!-- ACTORS: Human roles and system principals. Name who initiates, who is acted upon, and which runtimes participate.
  Examples: site visitor, author, SvelteKit load function, Vitest, Playwright, an upstream API.
-->

| Actor | Type | Role |
|-------|------|------|
| `{Name}` | `{human \| system}` | {What they do in this subject} |
| `{Name}` | `{human \| system}` | {What they do in this subject} |

### End-to-end narrative

<!-- NARRATIVE: One or two paragraphs in plain language. Cover trigger, major stages, and outcome.
  Application: how a visitor enters, which routes run, what they see.
  Page: how the visitor reaches the route, what the page renders, where they go next.
  Component: who imports it, what props it takes, what it renders.
  Library: who imports the module, what a call does, what the caller does with the return value.
  Integration: who calls out, what is sent and received, how the UI uses the result.
-->

{Describe the end-to-end flow here.}

### In scope / out of scope

<!-- SCOPE: Prevent the next author or LLM from expanding into adjacent systems accidentally. -->

| In scope | Out of scope |
|----------|----------------|
| {What this document and codebase own} | {Owned elsewhere — link the sibling doc or name the path} |
| {What this document and codebase own} | {Owned elsewhere — link [BASE.md](./BASE.md) for repo layout} |

### Technology stack

<!-- TECHNOLOGY STACK: Required for Applications; recommended for every other kind.
  Application example: Svelte 5, SvelteKit, Vite, Tailwind, adapter, test runners.
  Page / component example: Svelte runes, Tailwind classes, `#lib` imports.
  Library example: TypeScript module, Vitest.
  Integration example: HTTP client, provider SDK, env keys.
-->

| Layer | Technology | Version / notes |
|-------|-----------|-----------------|
| `{UI \| Routing \| Styling \| Test \| Deploy}` | `{name}` | `{version or "—"}` |
| `{...}` | `{name}` | `{...}` |

### Key constraints

<!-- KEY CONSTRAINTS: Non-obvious rules that influence design. Privacy, backwards-compatibility, external platform limits, scope restrictions, performance.
  Each bullet states the constraint and why it matters.
  Examples:
    No comments in source; document behavior here.
    New pages need unit, component, and e2e tests colocated with source.
    Shared layout must not break sibling routes.
-->

- {Constraint 1 — e.g. "Do not add comments in source. This document is the source of truth."}
- {Constraint 2 — e.g. "A new page ships with unit, component, and e2e tests beside the files they cover."}
- {Constraint 3 — e.g. "Svelte 5 runes are forced for project files in `vite.config.ts`."}
- {Constraint 4 — e.g. "Shared layout changes must not break existing routes."}

---

## Architecture

<!-- ARCHITECTURE (REQUIRED): ASCII block diagram showing system boundaries, routes, modules, and data stores.
  Use indentation for hierarchy, vertical pipes and arrows for direction, and inline annotations for routes and load functions.
  Prefer ASCII inside a fenced code block. Add a Mermaid block only if a second view materially helps.
  Applications: show visitor entry, root layout, pages, `#lib`, and any adapter/host.
  Pages: show navigation in, load/page, components used, navigation out.
  Components: show parent -> component -> slots/events.
  Libraries: show importing files -> `#lib/{path}` -> return value. Link [BASE.md](./BASE.md) for the workspace map.
  Integrations: show caller -> network -> provider -> response mapping.
-->

```
{Visitor / Parent / Boundary A}
    |
    | {Trigger: navigation | form | import}
    | -> {load or handler name}()
    |
    v
{Layout / Page / Boundary B}
    |
    | {Route / match}: {path}
    |
    v
{Component / Module}
    |
    | File: src/{path}
    | Export: {name}()
    |
    v
{Response / next route / render}
    |
    |-- {Branch 1}
    |-- {Branch 2}
    |     |-- {Sub-step}
    |-- {Branch N}
```

<!-- ARCHITECTURE SUBSECTIONS: One H3 per significant boundary — root layout, a route group, a `#lib` module, an external API.
  Describe location, what it exposes, and the contract (route, props, return type).
  If a sibling doc already covers that boundary, summarise in 2–3 sentences and link.
-->

### {Boundary name} (`{identifier}`)

{Where it lives, what it exposes, how it connects to this subject, and the contract it produces or consumes.}

---

## Data Flow

<!-- DATA FLOW (REQUIRED): Break the flow into numbered phases. Each phase is an H3 ("### N. Phase name").
  Steps number continuously across the whole section (phase 2 continues from phase 1).
  Each step references the specific file and function. Include conditional branches, error paths, and empty states inline.
  Applications: phases are visitor flows (enter, act, leave) citing layouts and pages.
  Pages: phases are navigate -> load -> render -> interact.
  Components: phases are receive props -> render -> emit.
  Libraries: phases are call -> validate -> compute -> return.
  Integrations: phases are request -> map -> persist or display.
-->

### 1. {Phase name — e.g. "Navigation" / "Render" / "Module call"}

1. {Triggering navigation or user action and where it originates. File: `src/routes/{file}` or `src/lib/{file}`.}
2. {Next processing step. Reference the load function, component, or export.}
3. {Routing, filtering, or transformation. Include contract details where relevant:}
   - Route: `{path}`
   - Props / params: `{ {field}: {type}, ... }`
4. {How the result reaches the next stage (render, navigation, return value).}

### 2. {Phase name — e.g. "Load and render"}

5. {Continue numbering from the previous phase.}
6. {Eligibility checks. Sub-bullets for each condition:}
   - {Condition 1}
   - {Condition 2}
7. {Render or return. Note empty and error states.}

### 3. {Phase name — e.g. "Interact / Navigate"}

8. {How the visitor or caller continues after the first render.}
9. {Validation or guards.}
10. {Decision to continue, wait, or exit.}

### N. {Final phase}

<!-- Cover result, navigation away, cleanup, and any continuation. -->

{N}. {Final steps.}

---

## Directory Structure

<!-- DIRECTORY STRUCTURE (REQUIRED): File trees grouped by role. Each group is an H3.
  Include an inline comment for every listed file. List only files this subject owns.
  Repo-wide roles for `src/routes` and `src/lib` are in [BASE.md](./BASE.md).
  After the trees: Modified Existing Files, then Related Files Outside This Tree.
-->

### Routes

```
src/routes/{path}/
  +page.svelte             # page UI
  +page.ts                 # universal load (if present)
  +page.server.ts          # server load / actions (if present)
  {page}.e2e.ts            # Playwright e2e
```

### Library

```
src/lib/{path}/
  {module}.ts              # export; imported as #lib/{path}
  {module}.spec.ts         # Vitest unit
  {Component}.svelte       # shared UI
  {Component}.svelte.spec.ts  # Vitest component
```

### Config

```
vite.config.ts             # adapter, runes, Vitest projects (only if this subject changes it)
playwright.config.ts       # e2e runner (only if this subject changes it)
```

### Modified Existing Files

<!-- Every pre-existing file that was changed for this subject. One row per file.
  Omit the table (and say so) only when the subject is greenfield with zero edits outside its new directories.
  Typical edits: a new link in the root layout, a new export from `src/lib/index.ts`.
-->

| File | Change |
|------|--------|
| `{src/path/to/file.ts}` | {One-line description of what was added or changed} |
| `src/routes/+layout.svelte` | {Import or slot added for this subject} |

### Related Files Outside This Tree

<!-- REQUIRED as a table whenever logic or UI lives in another route, module, or repo.
  Examples: root layout that wraps this page, a `#lib` helper this page calls.
-->

| File / system | Role |
|---------------|------|
| `{path}` | {How it participates} |
| `{path}` | {How it participates} |

---

## Implementation Modules

<!-- IMPLEMENTATION MODULES (REQUIRED): One H3 per module, page, component, load, or action.
  For each: key types/interfaces (with field descriptions), key helpers, and step-by-step processing logic.
  Use TypeScript fenced blocks for data contracts.
  Shared logic belongs in `src/lib` (`#lib`). Route files stay focused on that route. See [BASE.md](./BASE.md).
-->

### Types (`src/lib/{path}/` or colocated)

Key types:

- **`{ITypeName}`** - {Purpose}. Contains `{field1}`, `{field2}`, `{field3}`, etc.
- **`{ITypeName}`** - {Purpose}. Contains `{field1}`, `{field2}`, etc.

Key helpers:

- **`{helperName}({params})`** - {What it checks/returns and the logic behind it.}
- **`{helperName}({params})`** - {What it checks/returns.}

### {Module Name} (`src/lib/{path}/{file}.ts`)

<!-- Trigger, processing logic step-by-step, and important implementation details (errors, empty results). -->

- {How it is called (`#lib/{path}`).}
- {Step-by-step logic, using sub-bullets for conditions and branches.}
- {Return value and downstream effects.}

### {Page / Layout} (`src/routes/{path}/+page.svelte`)

**`{load or component}`** {describe what it resolves/produces}:

1. {Read params, props, or `$props()`.}
2. {Call `{name}()` from `#lib/{path}` if needed.}
3. {Render or return.}
4. Returns `{markup or data}` with `{field1}`, `{field2}`.

### {Config / environment} (`{path}`)

{Configuration mechanism: static vs dynamic, fallback / fail-closed behaviour.}

| Field | Type | Purpose |
|-------|------|---------|
| `{fieldName}` | `{type}` | {What it controls. Note empty/default behavior.} |
| `{fieldName}` | `{type}` | {What it controls.} |

The config is consumed by:
- **`{consumer1.ts}`** - {How it uses the config.}
- **`{consumer2.ts}`** - {How it uses the config.}

---

## State Management

<!-- OPTIONAL: Client or in-process state that survives navigation or concurrent requests.
  Include for Svelte runes / stores that outlive a single component, or session persistence.
  Remove if the subject has no client or process state beyond a single render.
-->

{Brief explanation of stores or shared runes used and why they exist.}

### {Store or rune name} (`src/{path}`)

| State Field | Type | Purpose |
|-------------|------|---------|
| `{field}` | `{type}` | {What it holds and who reads/writes it} |
| `{field}` | `{type}` | {What it holds} |

**Usage pattern:**

```typescript
const value = {read};

{write}({payload});
```

### {Persistence bridge}

| Key | Type | Set By | Read By |
|-----|------|--------|---------|
| `{key}` | `{type}` | `{module}` | `{module}` |

---

## Data Stores

<!-- OPTIONAL: Include when the subject reads or writes durable or file-backed content.
  Use one H3 per store (JSON content, CMS, later database).
  For each store: attribute table, then access-pattern table.
  If an existing store was extended, document only the new fields under a separate H3.
  If the subject writes only to existing stores and creates none, say so explicitly at the top.
-->

{One-line statement: new stores created vs existing stores extended vs existing stores written without schema change.}

### {Store Name} ({kind: content file | CMS | API cache | ...})

| Attribute | Type | Description |
|-----------|------|-------------|
| `{field}` | {Type} | {Description} |
| `{field}` | {Type} | {Description} |

| Access pattern | Key | Extra | Purpose |
|----------------|-----|-------|---------|
| `{query}` | `{field}` | `{field}` | {Who queries this and why} |

### {Existing Store Name} (Extended)

<!-- New fields on a pre-existing store. Document only the additions. -->

| New Field | Description |
|-----------|-------------|
| `{field}` | {What it stores and how it relates to the feature} |

{Explain how feature records are distinguished from existing records.}

---

## Routing

<!-- OPTIONAL: SvelteKit route graph for this subject. Include when the subject owns or substantially changes routes.
  Remove if there is a single module with no navigation.
  Always include (1) a route diagram and (2) a params / data contract showing how page data evolves.
-->

Routing style: `{file-based SvelteKit | form actions | ...}`
Entry: `{/path}`
Defined in: `src/routes/{path}`

### Route flow

```
[/]
    |
    v
{+layout.svelte} (src/routes/+layout.svelte)
    |
    v
{/{segment}} (+page.svelte)
    |
    v
{Choice: action?}
    |-- {action A} --> [{Result}]
    |-- {action B} -->
        |
        v
    {/{other}} (+page.svelte)
```

### Route table

| Path | File | Load / actions | Purpose |
|------|------|----------------|---------|
| `{/}` | `src/routes/+page.svelte` | {load or —} | {Why this route exists} |
| `{/path}` | `src/routes/{path}/+page.svelte` | {load or —} | {Why this route exists} |

### Page data contract

```typescript
// +page.ts / +page.server.ts data
{ {field1}, {field2} }

// After {action}
{ {field1}, {field2}, {newField} }
```

---

## External Integrations

<!-- OPTIONAL: Third-party contracts this subject calls — analytics, form backends, auth, CMS, GitHub, or other HTTP APIs.
  Remove if there are no outbound third-party calls (in-repo module calls belong in Implementation Modules).
-->

### {Provider or protocol} (`{path or client}`)

| Name / operation | Variables / params | Purpose |
|------------------|--------------------|---------|
| `{operation}` | `{vars}` | {When and why this is used} |
| `{operation}` | `{vars}` | {When and why this is used} |

### Payload parameters ({category})

| Parameter | Key | Example Value |
|-----------|-----|---------------|
| `{Display Name}` | `{key}` | `{example}` |
| `{Display Name}` | `{key}` | `{example}` |

### Formatting utilities (in `{path/to/format.ts}`)

- `{functionName}({params})` - {What it does}. Example: `{input}` becomes `{output}`.
- `{functionName}({params})` - {What it does}. Example: `{input}` becomes `{output}`.

---

## Input / Event Parsing

<!-- OPTIONAL: Include if the feature parses inbound user input (form fields, query params, webhook bodies).
  Remove if there is no inbound parser. Request-body validation for an API this subject owns belongs under API Surface.
-->

File: `src/lib/{path}/{parser}.ts`

### Accepted formats

| Format | Example | Parsed as |
|--------|---------|-----------|
| {Format name} | `{example input}` | {field1}=`{value}`, {field2}=`{value}` |
| {Format name} | `{example input}` | {field1}=`{value}`, {field2}=`{value}` |

### Normalization rules

1. {Rule 1}
2. {Rule 2}
3. {Rule 3}

### Output

```typescript
interface {IParsedResult} {
  {field1}: {type};   // {Description}
  {field2}: {type};   // {Description}
  {valid}: boolean;
  {invalidReason}?: string;
}
```

---

## Cross-Cutting Concerns

<!-- OPTIONAL: Patterns that span modules — SEO, theming, analytics, favicon, root layout behaviour.
  Remove if Isolation and Safety plus a single module H3 already cover the only shared pattern.
  Name the file. Prefer numbered steps over prose.
-->

File: `src/{path}`

{Describe the cross-cutting pattern.}

1. {Step 1}
2. {Step 2}
3. {Step 3}

{Note which existing pattern this follows.}

---

## Lifecycle / State Metadata

<!-- OPTIONAL: Status or metadata written onto shared records so UIs or downstream systems can read progress without an extra request.
  Remove if no shared record is annotated.
-->

{What field is written, where it is written, and why.}

### Structure

```typescript
type {TStateEnum} = "{state1}" | "{state2}" | "{state3}";

interface {IStateMetadata} {
  state: {TStateEnum};
  {optional_field}?: {type};
  updated_at: string;
}
```

### State transitions

| State | Set by | When | Frontend / consumer indicator |
|-------|--------|------|-------------------------------|
| `{state1}` | `{module/function}` | {Trigger condition} | {How the consumer shows it} |
| `{state2}` | `{module/function}` | {Trigger condition} | {How the consumer shows it} |

### Resilience

{Error handling for these writes.}

---

## Isolation and Safety

<!-- OPTIONAL: Mechanisms that prevent this subject from interfering with existing pages, layouts, or `#lib` modules.
  Omit only when there is truly no shared layout, route prefix, or module namespace.
  Each mechanism is an H3. Name the guard, cite the file.
-->

### 1. {Guard name — e.g. "Route prefix `{/path}`"}

In `{src/path/to/file.ts}`, {describe how the guard works}.

{Explain the downstream effect of this guard.}

### 2. {Guard name — e.g. "Dedicated `#lib` module"}

{Describe distinct identifiers (route prefixes, component names, CSS classes) that do not overlap with existing ones.}

### 3. {Guard name — e.g. "Layout slot isolation"}

{Describe how the shared layout leaves sibling routes unchanged.}

---

## Resource Bindings and Environment Variables

<!-- OPTIONAL: How each route, load, or script gets runtime configuration.
  SvelteKit: `$env/static/public`, `$env/static/private`, `$env/dynamic/*`.
  Group by consumer. Columns: Type (`public` / `private` / `dynamic`), Variable, Source.
  Remove only if there is no runtime configuration.
-->

{Binding strategy: public vs private env, which loads or modules read them.}

### {Route / module name}

| Type | Variable | Source |
|------|----------|--------|
| `public` | `PUBLIC_{NAME}` | {Where it is set} |
| `private` | `{NAME}` | {Where it is set} |

---

## API Surface

<!-- OPTIONAL: HTTP routes this subject owns (`+server.ts`) or form actions it exposes.
  Remove if the subject has no API (pure page render with no actions).
  Start with a summary table, then document each operation. Include validation and errors when they exist.
  Owned routes: method + path + handler file.
  Consumed APIs: list the operations the caller uses; detailed behaviour lives in that Integration doc when it exists.
-->

### Endpoint / operation summary

| Method / action | Route or name | Description | Handler |
|-----------------|---------------|-------------|---------|
| {METHOD or `action`} | `/{path}` | {Short description} | `{file}` |
| {METHOD} | `/{path}` | {Short description} | `{file}` |

### {METHOD} `/{route}`  (or action `{name}`)

{Description of what this operation does.}

**Handler:** `src/routes/{path}/+server.ts` — `{functionName}()`.

**Query / path parameters:**
- `{param}` (optional/required): {Description}

**Request body:** (for POST/PUT/PATCH only)

```typescript
{
  {field}: {type}
}
```

**Logic:**
1. {Step 1.}
2. {Call `#lib/{path}`.}
3. {Step 3.}

**Response:**

```typescript
{
  {field}: {type};
  {field}: {type};
}
```

**Error responses:**
- `{code}` — {When}

### Request validation

{Validation strategy. Reference the file where schemas are defined, preferably under `src/lib`.}

---

## Client Surfaces

<!-- OPTIONAL: Other applications that consume this subject.
  Do not invent a one-off "Frontend — {X}" H2. Remove if this document *is* the application — put UI modules under Implementation Modules instead — unless a *different* client also consumes it.
-->

{Which client, which route, and which API Surface operations it calls.}

### Route

`{path}` — {how users reach it}. Component: `{Name}`.

### API client

`src/{client}.ts`:

| Method | Backend operation | Purpose |
|--------|-------------------|---------|
| `{fn}` | `{route}` | {What the UI uses it for} |

### UI capabilities

| Feature | Behaviour |
|---------|-----------|
| {Control} | {What it does and which API it calls} |
| {Control} | {What it does} |

---

## Deployment

<!-- OPTIONAL: How this subject is built and hosted.
  Include for Applications, or when a Page/Integration depends on adapter or host behaviour.
  Remove if deployment is unchanged and already covered by [SITE.md](./SITE.md).
-->

Adapter: `{@sveltejs/adapter-auto | adapter-node | adapter-static | ...}`
Host: `{not chosen | provider}`
Defined in: `vite.config.ts` (`sveltekit({ adapter })`)

| Surface | How it is produced | Notes |
|---------|--------------------|-------|
| `{site}` | `yarn build` | {Output directory or adapter target} |
| `{preview}` | `yarn preview` | {Local production preview} |

{What fails if the adapter does not match the host.}

---

## External Dependencies

<!-- OPTIONAL: Contracts that do not live in this repository — DNS, third-party credentials, another app.
  Remove if every dependency is an in-repo import (those belong under Implementation Modules or External Integrations).
-->

### {Dependency name} ({provider})

{Where it lives and what this subject needs it to grant or provide.}

- `{permission or resource}` — {why}
- `{permission or resource}` — {why}

{What fails at runtime if the dependency is missing.}

---

## Extension Points

<!-- EXTENSION POINTS (REQUIRED): Primary surface for future developers and LLMs.
  Write recipes, not philosophy. Each recipe: goal, files to change, files/resources not to change, how to verify.
  Include colocated tests (unit, component, e2e) per `.cursor/rules/test.mdc`.
  Repo layout rules are in [BASE.md](./BASE.md). The recipes below are the default shapes — replace them with recipes for this subject, and delete any that do not apply.
-->

{One paragraph: what kinds of change this subject is designed to absorb, and what is deliberately hard (shared layout, shared `#lib` barrel).}

### Contracts to honour

| Kind | Values / pattern | Where enforced |
|------|------------------|----------------|
| `{route}` | `{/path}` | `{+page.svelte or +server.ts}` |
| `{#lib export}` | `{name}` | `src/lib/{path}` |
| `{test suffix}` | `{*.spec.ts / *.svelte.spec.ts / *.e2e.ts}` | `.cursor/rules/test.mdc` |

### Recipe: Add a page

1. Add `src/routes/{path}/+page.svelte`. Put shared UI in `src/lib`, not in another route.
2. Add `src/routes/{path}/{name}.e2e.ts`. Add `*.svelte.spec.ts` for new components and `*.spec.ts` for new modules.
3. **Do not** put page-specific UI in `src/lib`. **Do not** add comments in source; update this document instead.
4. Verify: `yarn check`, then `yarn test`.

### Recipe: Add a `src/lib` component

1. Add `src/lib/{path}/{Name}.svelte` and `{Name}.svelte.spec.ts`. Export from `#lib` only if other routes should import it.
2. **Do not** duplicate the component under `src/routes`. **Do not** skip the component test.
3. Verify: `yarn test:unit`.

### Recipe: Add a library module

1. Add `src/lib/{path}/{module}.ts` with `{module}.spec.ts`. Import as `#lib/{path}`.
2. **Do not** put shared logic in a `+page.svelte`. **Do not** skip the unit test.
3. Verify: `yarn test:unit`.

### Recipe: Add an environment variable

1. Choose public vs private (`$env/static/public` vs `$env/static/private`). Document it in Resource Bindings.
2. **Do not** put secrets in client components. **Do not** commit `.env` files that hold secrets.
3. Verify: `yarn dev` and the load or module that reads the value.

### Rollout / recovery (if applicable)

{Numbered procedure, or remove this subsection if there is no staged rollout.}

---

## Known Limitations and TODOs

<!-- KNOWN LIMITATIONS (REQUIRED): Each limitation is an H3. State what is limited, why, and what a future fix would look like.
  Do not hide extension recipes here — those belong in Extension Points. Limitations are gaps, not how-to-extend.
-->

### {Limitation title}

{Describe the current limitation, why it exists, and the recommended approach for resolving it in the future.}

### {Limitation title}

{Describe the current limitation.}

---

## Glossary

<!-- GLOSSARY (REQUIRED): Every domain-specific term introduced in this document — domain concepts, technical patterns, and abbreviations. Alphabetical. -->

| Term | Definition |
|------|------------|
| **{Term}** | {Definition} |
| **{Term}** | {Definition} |
| **{Term}** | {Definition} |
| **{Term}** | {Definition} |
