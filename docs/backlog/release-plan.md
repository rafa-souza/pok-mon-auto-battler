# Release plan

> Phases come from `roadmap.md` (the project's own roadmap) plus the harness work
> the reverse-engineering baseline showed is needed first. Items are in
> [now-next-later](now-next-later.md).

| Phase | Features | Delivery | Dependencies |
| --- | --- | --- | --- |
| 0 — Baseline | Single-player core: shop, bench, board, auto-battles, economy, levels, merging, synergies, missions, bots, tilted 2.5D board, digivolution. Recorded as `implemented` baseline specs in `docs/specs/`. | Done | None |
| 1 — Harness | Package manager decision, hooks/CI/docs-check, seed seam, full-run determinism, legal actions per phase, uid ordering (BL-001..BL-009) | Now | Phase 0 |
| 2 — Hardening | Coverage gaps, layering fixes, rng stream split, dead features decided (BL-010..BL-024) | Next | Phase 1 |
| 3 — Online | Lovable Cloud sign-in, rooms with join codes, online rounds replayed from a shared seed (BL-025..BL-027; roadmap items ONL-001..ONL-008) | Later | Phase 1 (determinism), Phase 2 (BL-024) |
| 4 — Product | North-star telemetry, naming/branding, asset licensing, cleanup (BL-028..BL-037) | Later | — |

## Online items carried from the roadmap

| ID | Requirement | Status |
| --- | --- | --- |
| ONL-001 | Sign-in with Lovable Cloud | planned (roadmap "next step") |
| ONL-002 | Rooms with join codes; 2–8 players | planned (player count only in the Lovable plan) |
| ONL-003 | Online rounds with pairings between real players | planned |
| ONL-004 | Battles replayed from a shared seed; only boards sent at round start | planned (enabler implemented: deterministic simulation) |
| ONL-005 | Host client runs the round timer; both players confirm results; casual, not cheat-proof | doc-only (Lovable plan) |
| ONL-006 | Live board sync | planned |
| ONL-007 | No `Math.random` in game logic; `makeRng(seed)` only | implemented (at risk: INC-003) |
| ONL-008 | Backend client and `.env` handling | planned (`.env` not git-ignored: BL-003) |
