---
id: SPEC-0034
title: Routing, SSR and document head
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: []
blocks: [SPEC-0035]
tests:
  - src/test/app-routing.test.tsx
baseline:
  source: reverse-engineering
  requirements: [APP-001, APP-002, APP-003, APP-004, APP-005, APP-006, APP-020]
  known_issues: [INC-037, INC-046]
---

# SPEC-0034: Routing, SSR and document head

## Purpose

Describes the TanStack Start scaffolding that serves the game: the single route `/`, the per-request router and React Query client, the root document head, fonts, the 404 and error boundary components, and `robots.txt`. Code: `src/router.tsx`, `src/routeTree.gen.ts` (generated, do not edit), `src/routes/__root.tsx`, `src/routes/index.tsx`, `public/robots.txt`. Server-side error handling is SPEC-0035.

## User Outcome

Opening the site renders the game server-side and client-side under one route, with correct title/metadata, fonts and friendly 404 and error screens.

## Scope

- Route `/` and the generated route tree
- Router creation and QueryClient lifecycle
- Root head metadata and fonts
- Not-found and error boundary components
- robots.txt

## Non-Goals

- Game UI (UI specs)
- Server error middleware (SPEC-0035)
- Online rooms/routes (planned)
- Using React Query (nothing uses it)

## Flow

1. `getRouter()` creates a router with a fresh `QueryClient` for each call (each SSR request).
2. The root route renders head tags, fonts and the outlet; `/` renders `Game` with `ssr: true`.
3. Unknown paths render `NotFoundComponent`; render errors render `ErrorComponent`, which reports through `reportLovableError`.

## Data

Router context `{queryClient}`; router options `scrollRestoration: true`, `defaultPreloadStaleTime: 0`. Head: `<html lang="en">`, title "Digi Tactics", description "A Digimon auto-battler.", og:type website, twitter:card summary_large_image, twitter:site "@Lovable" (template default), favicon `/favicon.ico`; index route overrides the title with "Digi Tactics — Digimon Auto-Battler" and an SEO description; no og:image. Fonts: Google Fonts Bungee + Outfit (400/600/700) loaded at runtime with a preconnect to fonts.googleapis.com only.

## UI Notes

404 page with a "Go home" link; error page with "Try again" (`router.invalidate(); reset()`) and a home link.

## Acceptance Criteria

1. There is a single route `/` (`routes/index.tsx`) that renders `Game`; the route tree is generated (`routeTree.gen.ts`, not edited by hand) and registered with `ssr: true`. Tested only: `/` resolves to a non-root match. [APP-001 · implemented+tested (route match only) · app-routing.test.tsx]
2. `getRouter()` creates a fresh `QueryClient` per router (per SSR request) with `scrollRestoration: true` and `defaultPreloadStaleTime: 0`; the router context is `{queryClient}`. [APP-002 · implemented · none]
3. React Query is set up (provider in the root) but no query or server function exists (no `useQuery`/`createServerFn`, INC-037). [APP-003 · dead · none]
4. Root head sets `<html lang="en">`, title "Digi Tactics", description "A Digimon auto-battler.", og:type website, twitter:card summary_large_image, twitter:site "@Lovable", favicon `/favicon.ico`; the index route overrides the title with "Digi Tactics — Digimon Auto-Battler" and an SEO description; there is no og:image (INC-046). [APP-004 · implemented · none]
5. Fonts Google Fonts Bungee + Outfit (400/600/700) load at runtime with a preconnect to fonts.googleapis.com only. [APP-005 · implemented · none]
6. 404 renders `NotFoundComponent` with a "Go home" link; the error boundary `ErrorComponent` logs, reports through `reportLovableError(error, {boundary: "tanstack_root_error_component"})`, and offers "Try again" (`router.invalidate(); reset()`) and a home link. [APP-006 · implemented · none]
7. `public/robots.txt` allows all crawlers; there is no sitemap. [APP-020 · implemented · none]

## Open Questions

- IMP-ARCH-07: will online rooms need routes (`/room/$code`)? Should SSR stay on for a canvas game?
- INC-037: remove React Query or keep it for online play?
- INC-046: should the branding (twitter:site @Lovable, repo vs UI name) be fixed?
- INC-048: is allow-all robots acceptable given asset rights?

## Prompt Notes

- Requirements: One SSR route; per-request QueryClient; branded head; graceful 404/error.
- Entities: Router, QueryClient, root route, index route, head metadata.
- Approach: TanStack Start file routes with generated tree.
- Structure: `src/router.tsx`, `src/routeTree.gen.ts`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `public/robots.txt`.
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test. Do not edit `routeTree.gen.ts`.
- Safeguards: Browser APIs must be guarded for SSR.
- Tests: Missing: SSR render of `/` without throwing (H13), head tags, 404 and error components.
