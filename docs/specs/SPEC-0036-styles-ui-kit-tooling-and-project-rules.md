---
id: SPEC-0036
title: Styles pipeline, UI kit, tooling and project rules
status: implemented
priority: P2
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: []
blocks: []
tests: []
baseline:
  source: reverse-engineering
  requirements: [APP-013, APP-014, APP-015, APP-016, APP-017, APP-018, APP-019, APP-021]
  known_issues: [INC-038, INC-039, INC-045]
---

# SPEC-0036: Styles pipeline, UI kit, tooling and project rules

## Purpose

Records the build and tooling baseline of the repo: Tailwind v4 CSS-first styles, the vendored shadcn kit, TypeScript/ESLint/Prettier, Vitest, Vite via the Lovable config, supply-chain guards, and two Lovable process rules. Code/config: `src/styles.css`, `src/components/ui/*`, `src/hooks/use-mobile.tsx`, `tsconfig.json`, `eslint.config.js`, `.prettierrc`, `vitest.config.ts`, `src/test/setup.ts`, `vite.config.ts`, `bunfig.toml`, `package.json`, `AGENTS.md`, `.lovable/north-star/north-star.md`.

## User Outcome

Contributors get a consistent, guarded toolchain and know which template and process rules not to break.

## Scope

- Tailwind v4 setup and token map
- Vendored shadcn kit and `useIsMobile`
- TypeScript, ESLint, Prettier configuration
- Vitest/jsdom setup
- Vite config rules, Cloudflare target
- Supply-chain settings and pins
- Lovable process rules

## Non-Goals

- Game theme colours (SPEC-0033)
- CI pipeline definition
- Choosing a package manager (INC-045 open)

## Flow

1. `styles.css` imports Tailwind v4 (`@import "tailwindcss" source(none)`, `@source "../src"`) and `tw-animate-css`, then the `@theme inline` token map, dark-only `:root` palette and about 1300 lines of bespoke game/FX CSS.
2. `vite.config.ts` delegates to `@lovable.dev/vite-tanstack-config`; the server entry is redirected to `src/server.ts`.
3. Tests run through Vitest (jsdom, globals) with `src/test/setup.ts` stubs.

## Data

| Area | Setting |
|---|---|
| TypeScript | strict + `exactOptionalPropertyTypes`; unused locals allowed |
| ESLint | v9 flat config; no-unused-vars off; `server-only` import forbidden |
| Prettier | width 100, double quotes, trailing commas |
| Vitest | jsdom, globals, include `src/**/*.{test,spec}.{ts,tsx}`; setup stubs `scrollTo` and `matchMedia` (`matches: false`) |
| Vite | all via `@lovable.dev/vite-tanstack-config`; nitro builds for Cloudflare by default |
| bun | `minimumReleaseAge = 86400` (24 h), 5 excluded `@lovable.dev/*` packages; exact pins: vite 8.1.5, nitro beta, TanStack Start/Router, Lovable config |
| shadcn | 46 files, style new-york, slate, lucide; `useIsMobile` breakpoint 768 |

## UI Notes

None directly; game styling is SPEC-0033.

## Acceptance Criteria

1. Styles use Tailwind v4 CSS-first (`@import "tailwindcss" source(none)`, `@source "../src"`), `tw-animate-css`, a `@theme inline` token map, a dark-only `:root` palette and about 1300 lines of bespoke game/FX CSS (INC-039). [APP-013 · implemented · none]
2. The shadcn/ui kit (46 files, style new-york, slate, lucide) is vendored in `src/components/ui`; only `button`, `dialog` and `hover-card` are used by the game, and `useIsMobile` (breakpoint 768) is only used by the unused `sidebar` (INC-038). [APP-014 · dead (unused part) · none]
3. Tooling: TypeScript strict + `exactOptionalPropertyTypes` (unused locals allowed); ESLint 9 flat config (no-unused-vars off, `server-only` import forbidden); Prettier (width 100, double quotes, trailing commas). [APP-015 · implemented · none]
4. Tests: Vitest + jsdom, globals; setup stubs `scrollTo` and `matchMedia` (always `matches: false`); include `src/**/*.{test,spec}.{ts,tsx}`. [APP-016 · implemented · none]
5. Vite config delegates everything to `@lovable.dev/vite-tanstack-config` (rule: do not add plugins it already provides); the server entry is redirected to `src/server.ts`; nitro builds for Cloudflare by default. The rule exists as a code comment only. [APP-017 · implemented (rule doc-only) · none]
6. Supply chain: bun `minimumReleaseAge = 86400` (24 h) with 5 excluded `@lovable.dev/*` packages (adding exclusions needs user confirmation); exact pins for vite 8.1.5, nitro beta, TanStack Start/Router and the Lovable config; both `bun.lock` and `package-lock.json` are tracked (INC-045). [APP-018 · implemented · none]
7. AGENTS.md (Lovable) process rule: do not rewrite pushed history and keep the connected branch working. [APP-019 · doc-only · none]
8. `.lovable/north-star/north-star.md` must not be deleted or reverted without asking the user. [APP-021 · doc-only · none]

## Open Questions

- INC-045: should one package manager and lockfile be chosen (bun vs npm)?
- IMP-TOOL-01: is Cloudflare the intended host, and are the Lovable template constraints permanent?
- INC-038: should the 43 unused kit components and `useIsMobile` be removed?
- Are the doc-only process rules (APP-019, APP-021) still wanted?

## Prompt Notes

- Requirements: Strict typing, pinned dependencies, template-owned Vite config.
- Entities: Tailwind tokens, shadcn kit, Vitest config, bunfig.
- Approach: Keep Lovable template config untouched; add tests under `src/test`.
- Structure: `src/styles.css`, `src/components/ui/*`, `src/hooks/use-mobile.tsx`, `vite.config.ts`, `vitest.config.ts`, `src/test/setup.ts`, `tsconfig.json`, `eslint.config.js`, `.prettierrc`, `bunfig.toml`, `package.json`, `AGENTS.md`.
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test.
- Safeguards: Do not add Vite plugins the Lovable config already provides; do not add bun release-age exclusions without user confirmation; do not delete the north-star file without asking.
- Tests: No tests for config; verify via lint, typecheck and `vitest run`.
