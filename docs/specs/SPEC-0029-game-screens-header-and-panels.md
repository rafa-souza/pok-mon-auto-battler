---
id: SPEC-0029
title: Game screens, header and side panels
status: implemented
priority: P0
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: []
blocks: [SPEC-0030]
tests: []
baseline:
  source: reverse-engineering
  requirements: [UI-001, UI-018, UI-019, UI-020, UI-021, UI-026, UI-027]
  known_issues: [INC-020, INC-021, INC-024, INC-065]
---

# SPEC-0029: Game screens, header and side panels

## Purpose

Describes the screen structure of the single-route game (`src/components/game/Game.tsx`) and the panels around the board (`Panels.tsx`, `Synergies.tsx`): title screen, header, Opponents, Shop, Bench and Economy. Per AGENTS.md R1 the UI should only dispatch actions; in practice it also copies some rule numbers (INC-020, INC-021). Board, drag/drop and replay are separate specs.

## User Outcome

The player moves from a title screen to the play screen and always sees round/stage, HP, gold, level, team size, shop, bench, opponents and economy.

## Scope

- Screen selection by `state.phase`
- Title screen
- Main header
- Opponents panel and mission track
- Shop, bench and economy panels
- Clear recording hook and copy language

## Non-Goals

- Board rendering and drop logic (SPEC-0030)
- Combat replay (SPEC-0032)
- Theme and kit (SPEC-0033)
- Shop and economy rules (economy spec)

## Flow

1. `Game` owns `useReducer(reducer, undefined, initialState)`; route `/` renders it.
2. `state.phase` picks title, missions, over or the main play screen.
3. Panels read state and dispatch actions (BUY, REROLL, LOCK, XP, SELL, MOVE, FIGHT).
4. In mission mode `MissionTrack` replaces Opponents and the header shows Stage n/total.

## Data

Opponents HP bar width = hp as a percentage (assumes max 100, INC-065). Panels hard-code `[3,5,7]` streak steps, "max 5", `min(50, ...)` and level 9 (INC-021). Shop tier colours use `TIER_BORDER`/`TIER_BG` for costs 1..5.

## UI Notes

Title: brand "Digi Tactics", fixed sprites (ids 2, 3, 1, 15, 27), a fan-game legal disclaimer, buttons for new game and missions. Header: "Round n" or "Stage n/total", HP, gold, level, team `board.length/level`. Fight is disabled with an empty board. Shop: 5 tier-coloured slots, lock/unlock ("for next round"), Buy XP, Reroll, odds, XP bar, economy box. Copy is English only.

## Acceptance Criteria

1. The whole game is one React component tree under route `/`; screens are chosen by `state.phase` (title, missions, over; everything else is the main play screen). [UI-001 · implemented · none]
2. Opponents panel ("Tamers") lists "You" plus bots sorted by HP descending, highlights the current opponent, shows "Out" when hp <= 0, and sizes the HP bar as hp percent (assumes max 100, INC-065); `MissionTrack` replaces it in mission mode. [UI-018 · implemented · none]
3. Shop panel has 5 slots coloured by cost tier, a lock/unlock button ("for next round"), Buy XP (disabled when gold < 4 or level >= 9), Reroll, odds and XP bar, and an economy box; Bench/Shop have no UI phase guard (INC-021). [UI-019 · implemented · none]
4. Main header shows "Round n" (standard) or "Stage n/total" (mission), HP, gold, level and team `board.length/level`; Fight is disabled with an empty board. [UI-020 · implemented · none]
5. Title screen shows brand "Digi Tactics", fixed sprites (ids 2, 3, 1, 15, 27), a fan-game legal disclaimer, and buttons for a new game and missions. [UI-021 · implemented · none]
6. Mission clears are written to storage from a UI effect (`recordClear`) and the local `clears` state is refreshed (INC-024; see SPEC-0026). [UI-026 · implemented · none]
7. Copy is English only and not localised; the "green tiles" hint depends on CSS colours. [UI-027 · implemented · none]

## Open Questions

- IMP-UI-06: should the UI be localised (the user base may be PT-BR)?
- INC-020/021: should rule numbers shown in the UI be derived from `rules.ts`?
- IMP-FLOW-01: should a run be resumable after reload instead of always opening the title screen?
- IMP-UI-02: should Sell exist beyond drag-to-shop and the hover-card button?

## Prompt Notes

- Requirements: Phase-driven screens; panels reflect state and dispatch actions only.
- Entities: `GameState.phase`, `MissionTrack`, Opponents `Row`, Shop slots.
- Approach: Single reducer in `Game.tsx`; presentational panels.
- Structure: `src/components/game/Game.tsx`, `Panels.tsx`, `Synergies.tsx`, `src/routes/index.tsx`.
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test. R1: UI dispatches actions only; no new rule numbers copied into the UI.
- Safeguards: Do not add game rules to components.
- Tests: No component tests: screen selection, header content, shop button disabling, Opponents sorting and Out label are untested.
