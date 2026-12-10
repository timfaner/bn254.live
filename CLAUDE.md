# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Delegation

When the session runs on a Fable model, do implementation work (editing code, registry files, tests) through subagents by default, and run those subagents on Opus (`model: "opus"` on the Agent tool). The main session plans, briefs the subagent, and checks the result. Do the implementation directly in the main session, or use a different model, only when the user explicitly says so.

## What this is

bn254.live is a static site (Astro 5, TypeScript, no client framework) that tracks which projects verify proofs or signatures on the BN254 curve, what would be lost if the curve were broken, and how much USD is exposed. Curated facts live in YAML, live USD numbers are fetched by collectors into JSON snapshots, and the site is rebuilt from both.

## Commands

```bash
npm run validate     # zod + cross-reference checks on everything under registry/
npm run typecheck    # tsc --noEmit
npm test             # node test runner via tsx (collectors/, lib/, site/charts/, site/scripts/)
npm run dev          # astro dev
npm run build        # validate, then astro build -> dist/
npm run preview      # serve dist/ (this is what .claude/launch.json "preview" starts, port 4321)
npm run collect      # fetch live exposure, write snapshots/latest.json + a history file (hits the network)
npm run backfill -- --from YYYY-MM-DD   # reconstruct daily 00:00Z snapshots from upstream history
```

Single test file or test name:

```bash
npx tsx --test lib/aggregate.test.ts
npx tsx --test --test-name-pattern "thinning" collectors/runner.test.ts
```

CI (pull requests) runs `validate`, `typecheck`, `test` on Node 26. There is no linter or formatter configured.

## Architecture

Data flows one way: `registry/` (curated YAML) + `snapshots/` (collected JSON) → `lib/` (pure joins) → `site/` (Astro pages rendered at build time).

- **`schema/`** — zod schemas and the types inferred from them; the single source of truth for every shape. `registry.ts` (projects, verifiers, components, trusted setups), `findings.ts`, `snapshot.ts`, `collector.ts` (the collector interface). Field comments carry bracketed numbers like `[3.4]` that refer to sections of `docs/structure.md`.
- **`registry/`** — hand-curated facts, never time-varying numbers.
  - `projects/<id>.yaml`: a project and its **verifiers**. The verifier is the unit of record: impact, loss, mitigations, migration and exposure source all hang off it. Its stable key is `"<project-id>/<verifier-id>"` (`verifierKey`), used in snapshots and URLs.
  - `components/<id>.yaml`: shared components (zkVMs, signing keys). They have no impact and no exposure of their own; their figure is the sum of the verifiers whose `uses` names them.
  - `setups.yaml`: trusted setups, referenced by `trustedSetup` slug.
  - `findings.yaml`: dated research results/advisories. The dashboard banner, security estimate, timeline and chart event markers are all derived from this file.
- **`lib/`** — `registry.ts`/`findings.ts`/`snapshots.ts` load and validate files (paths are resolved from `process.cwd()`, so run everything from the repo root). `aggregate.ts` is the view-model layer: pure functions only (no fs, no clock, no Astro) that join registry and snapshots into dashboard rows, totals, daily series and the reliance tree. The counting rules are documented at the top of that file and must stay in step with the methodology page.
- **`collectors/`** — one file per data source, default-exporting a `Collector` whose `id` matches `exposure.source` in the registry, registered in `collectors/index.ts`. `runner.ts` holds the pure logic (snapshot assembly, stale carry-forward, backfill, history thinning) and is what the tests cover; `run.ts` and `backfill.ts` are the thin CLI entry points that do I/O.
- **`snapshots/`** — `latest.json` plus `history/<takenAt with ':' → '-'>.json`. Written only by `npm run collect` / `backfill`; in production the `update.yml` workflow commits them every 6 hours, then builds and deploys to GitHub Pages. Treat this directory as bot-owned: don't hand-edit it.
- **`site/`** — Astro `srcDir` (set in `astro.config.mjs`, not the default `src/`). Pages call `getData()` in `site/utils/data.ts`, which loads everything once per build. `site/charts/` is hand-written SVG chart math (scales, stacking, treemap) with its own tests; there is no chart library. `site/config.ts` holds deployment constants (`SITE`, explorers, data notes).

Import aliases `@schema/*` and `@lib/*` are defined in both `tsconfig.json` and `astro.config.mjs`; use them from `site/`, and relative imports elsewhere (collectors, lib, scripts run under plain `tsx`).

## Rules that span files

- **Validation goes beyond zod.** `validateRegistry` in `lib/registry.ts` enforces cross-file invariants: file name equals `id`; a component id cannot also be a project id; every `uses`, `dependsOn` and `trustedSetup` must resolve; every entry in `setups.yaml` must be used; `impact: unaffected` requires `exposure.source: none`; a `direct` verifier may not list a mitigation with both `independentOfCurve` and `actsBeforeLoss` true (that makes it `guarded`); `manual` exposure needs `usd`, other sources need `key`. Run `npm run validate` after any registry edit.
- **Impact and counting.** `direct` / `guarded` / `unaffected` are defined in `docs/structure.md` §3 (written in Chinese; it is the design document for the content model) and publicly on the methodology page. A verifier's USD counts toward totals only if `isCounted` (affected, and the loss kind is money). USD comes only from snapshots; a missing reading is `null`, never 0.
- **Collectors never fail a run on partial data.** A collector omits keys it could not read and throws only if the whole source is unusable; the runner carries the previous value forward marked `stale`. `history()` (backfill) is the opposite: throw on any failed request, because backfilled files are permanent and never rewritten.
- **No research state in page copy.** Dates, bit estimates and who-said-what come from `registry/findings.yaml`. An unreviewed estimate must never be shown as the established one: the site shows the latest `reviewed` estimate and the latest claim side by side.
- **All user-facing strings live in `site/i18n/en.ts`**, typed by `Strings`. Adding a schema enum value (usage, mitigation type, loss kind, category…) means adding its display name there too; the maps use `satisfies Record<Enum, …>`, so typecheck flags missing ones. Proof-system keys and chain slugs are free-form strings in the schema, so their display names (`proofSystems`, `chains`) are not type-checked — add them by hand. Keys ending in `Html` are rendered as HTML and are authored only in that file, never taken from the registry. The file's header comment fixes the vocabulary (one word per concept) — follow it.
- **Redirects.** `/projects/<component-id>` redirects to `/components/<id>/` (generated in `astro.config.mjs` from the component file names), which is one reason ids must be unique across projects and components.
- `SITE.url` in `site/config.ts` must match `site` in `astro.config.mjs`. `SITE.repoUrl` is the public GitHub repository; "Submit a migration update" links open its `.github/ISSUE_TEMPLATE/migration-update.yml` form, so keep that file on `main`.

## Other docs

- `docs/structure.md` — content model and decisions (what each verifier field means, what counts as a safeguard, what does not).
- `docs/research/` — background research notes per sector; source material for registry entries, not rendered by the site (the `/research` page is built from `registry/findings.yaml`).
