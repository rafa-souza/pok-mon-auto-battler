---
id: SPEC-0026
title: Mission select, star unlocks and clear persistence
status: implemented
priority: P2
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0024, SPEC-0025]
blocks: []
tests:
  - src/test/missions.test.ts
baseline:
  source: reverse-engineering
  requirements: [MSN-002, MSN-004, MSN-005, MSN-017, MSN-018]
  known_issues: [INC-022, INC-024]
---

# SPEC-0026: Mission select, star unlocks and clear persistence

## Purpose

Covers how the player picks a mission and star, how cleared stars unlock higher stars (persisted in `localStorage`) and how missions look during planning. Code: `src/game/missions.ts` (`starUnlocked`, `readClears`, `recordClear`), `src/components/game/Game.tsx` (`MissionCard`, clear-recording effect), `Panels.tsx` (`MissionTrack`), `Board.tsx` (enemy ghost preview).

## User Outcome

The player sees one card per mission, can start any unlocked star, keeps progress across reloads and sees the next stage's enemies while planning.

## Scope

- Star unlock rule
- Clear storage format and safety
- When a clear is recorded
- Mission select cards and game-over screen
- Planning-phase ghost enemies and MissionTrack panel

## Non-Goals

- Run rules (SPEC-0025)
- Per-run history (only the highest cleared star is stored; IMP-MSN-04)

## Flow

1. Title screen opens mission select; each card shows its three star buttons, enabled by `starUnlocked`.
2. Starting a mission uses SPEC-0025.
3. When `phase === "over"` and `missionCleared`, a `Game.tsx` effect calls `recordClear(id, star)` and refreshes local `clears` state.
4. The game-over screen offers a retry at the same star.

## Data

Storage: `localStorage["digi-tactics-mission-clears"]` = JSON `Record<MissionId, number>`, values clamped to 0..3. Unlock rule: star 1 always; star n needs `cleared >= n-1`.

## UI Notes

Mission cards: boss sprite, title, boss, text, stage count, 3 star buttons. During planning the next stage's enemies appear as faded ghost units on the enemy half, on the tiles the fight will use; they cannot be hovered. `MissionTrack` replaces the Opponents panel and shows stage title/text and star. The game-over screen distinguishes cleared from failed.

## Acceptance Criteria

1. Star 1 is always unlocked; star n needs `cleared >= n-1` (`starUnlocked`): (0,1) true, (0,2) false, (1,2) true, (1,3) false, (2,3) true. [MSN-002 · implemented+tested · missions.test.ts]
2. Clears are stored in `localStorage["digi-tactics-mission-clears"]` as `Record<MissionId, number>` clamped to 0..3; reading is safe when `localStorage` is missing (SSR) or the JSON is bad; `recordClear(id, star)` writes only if `star > current`. [MSN-004 · implemented · none]
3. A clear is recorded by a `Game.tsx` effect when `phase === "over"` and `missionCleared`, not by the reducer (INC-024). [MSN-005 · implemented · none]
4. During planning the next stage's enemy squad is shown as faded ghost units on the enemy half on the tiles the fight will use and cannot be hovered; `MissionTrack` replaces the Opponents panel and shows stage title/text and star. [MSN-017 · implemented · none]
5. Mission select shows one card per mission (boss sprite, title, boss, text, stage count, 3 star buttons enabled by `starUnlocked`); the game-over screen distinguishes cleared and failed and offers a retry at the same star. [MSN-018 · implemented · none]

## Open Questions

- IMP-MSN-04: is storing only the highest cleared star enough (no per-run history)?
- Should `missions.ts` (core) keep doing `localStorage` I/O (INC-022)?
- Should clear recording move into the reducer (INC-024)?
- IMP-FLOW-01: should an in-progress mission be resumable after reload?

## Prompt Notes

- Requirements: Unlock rule and persistence as in ACs; SSR-safe storage access.
- Entities: `MissionId`, clears record, star, `MissionTrack`, ghost units.
- Approach: Keep pure `starUnlocked`; isolate storage in `readClears`/`recordClear`.
- Structure: `src/game/missions.ts`, `Game.tsx`, `Panels.tsx`, `Board.tsx`; `src/test/missions.test.ts`.
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test. Storage key `digi-tactics-mission-clears` must not change without a migration.
- Safeguards: Never throw on missing/invalid storage; never lower a stored star.
- Tests: Missing: storage read/write/clamp and bad JSON (MSN-004), clear effect (MSN-005), ghost units and MissionTrack (MSN-017), MissionCard star buttons (MSN-018).
