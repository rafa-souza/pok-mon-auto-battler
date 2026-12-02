---
id: SPEC-0010
title: Phase machine, action set and game start
status: implemented
priority: P0
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - AGENTS.md
  - roadmap.md
  - .lovable/plan
related_decisions: []
depends_on: [SPEC-0001]
blocks: [SPEC-0011, SPEC-0012]
tests:
  - src/test/start.test.ts
  - src/test/bots.test.ts
baseline:
  source: reverse-engineering
  requirements: [FLOW-001, FLOW-002, FLOW-003, FLOW-004, FLOW-005, FLOW-006, FLOW-015]
  known_issues: [INC-012, INC-015]
---

# SPEC-0010: Phase machine, action set and game start

## Purpose

Defines the phases and modes of the game, the full reducer action set, the initial state, how a standard game starts, and the transitions between title, missions, planning, combat and over. Code: `src/game/state.ts` and `src/components/game/Game.tsx`.

## User Outcome

The player moves through a clear flow: title screen, a planning phase to build the team, a combat replay, and back to planning until the run ends.

## Scope

Phases and modes; `initialState`; action list; `NEW_GAME`; `OPEN_MISSIONS`; `MAIN_MENU`; `FIGHT`; `COMBAT_DONE` acceptance and the Continue button; actions without phase guards; the latent `FIGHT` crash.

## Non-Goals

What `COMBAT_DONE` computes (SPEC-0011); seeds and logging (SPEC-0012); mission-specific flow (missions domain).

## Flow

```mermaid
stateDiagram-v2
  [*] --> title: initialState()
  title --> planning: NEW_GAME(seed)
  title --> missions: OPEN_MISSIONS
  missions --> planning: START_MISSION(id, star, seed)
  missions --> title: MAIN_MENU
  planning --> combat: FIGHT
  combat --> planning: COMBAT_DONE (not over)
  combat --> over: COMBAT_DONE (hp<=0, all bots dead, or mission cleared/failed)
  over --> planning: NEW_GAME / START_MISSION (retry)
  over --> title: MAIN_MENU
  planning --> title: MAIN_MENU
```

Actions with no phase guard (accepted in any phase, including `title` and `over`): `REROLL`, `BUY_XP`, `TOGGLE_LOCK`, `SELL` of bench units, bench-bench `MOVE`, `DIGIVOLUTION_DONE`, `NEW_GAME`, `START_MISSION`, `OPEN_MISSIONS`, `MAIN_MENU`. `BUY` is accepted in `planning` and `combat`.

## Data

Phases: `title`, `missions`, `planning`, `combat`, `over`. Modes: `standard`, `mission`.

Actions: `NEW_GAME{seed}`, `OPEN_MISSIONS`, `START_MISSION{id,star,seed}`, `MAIN_MENU`, `DIGIVOLUTION_DONE{id}`, `BUY{index,to?}`, `REROLL`, `BUY_XP`, `TOGGLE_LOCK`, `MOVE{from,to}`, `SELL{from}`, `FIGHT`, `COMBAT_DONE`.

`initialState()`: phase title, mode standard, seed 1, gold 0, level 1, hp 100, round 1, fresh pool, empty shop/bench/board/bots, `nextUid` 1, no digivolutions.

## UI Notes

Title screen, mission select, planning screen, replay with a Continue button after the replay, game-over screen (see SPEC-0011).

## Acceptance Criteria

1. Phases: `title`, `missions`, `planning`, `combat`, `over`; modes `standard`, `mission`. `initialState()` = title, standard, seed 1, gold 0, level 1, hp 100, round 1, fresh pool, empty shop/bench/board/bots, `nextUid` 1, no digivolutions. [FLOW-001 · implemented · no test]
2. The action set is `NEW_GAME{seed}`, `OPEN_MISSIONS`, `START_MISSION{id,star,seed}`, `MAIN_MENU`, `DIGIVOLUTION_DONE{id}`, `BUY{index,to?}`, `REROLL`, `BUY_XP`, `TOGGLE_LOCK`, `MOVE{from,to}`, `SELL{from}`, `FIGHT`, `COMBAT_DONE`. [FLOW-002 · implemented · no test]
3. `NEW_GAME(seed)` gives phase planning, standard mode, the 7 bots after their round-1 shopping, the player's first shop and gold 5. [FLOW-003 · implemented+tested · start.test.ts, bots.test.ts]
4. `OPEN_MISSIONS` returns `initialState()` with phase `missions`; `MAIN_MENU` returns `initialState()` (the current run is discarded). [FLOW-004 · implemented · no test]
5. `FIGHT` is accepted only in `planning`; it computes the whole combat, stores it in `state.combat`, sets `opponent` (standard) and moves to `combat`. [FLOW-005 · implemented · no test]
6. `COMBAT_DONE` is accepted only in `combat` with a stored result. The UI dispatches it when the user presses Continue after the replay; the result is not applied automatically. [FLOW-006 · implemented · no test]
7. `FIGHT` with no living bots would crash (`pick` undefined); this is a latent defect unreachable in normal play because the game ends when every bot is dead (INC-012). [FLOW-015 · implemented · no test]

## Open Questions

- IMP-FLOW-01: should a run be persistable or resumable after a reload (today it always restarts at the title screen)?
- IMP-FLOW-02: should combat results auto-apply (needed for online) instead of waiting for Continue?
- IMP-ECON-05: which actions should be legal in which phase (INC-015)?

## Prompt Notes

- Requirements: FLOW-001..006, 015.
- Entities: `GameState`, `Phase`, `Mode`, `Action`, reducer.
- Approach: Baseline spec: no change.
- Structure: `src/game/state.ts` (`initialState`, `newGame`, `reducer`), `src/components/game/Game.tsx`.
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules.
- Safeguards: Keep the reducer pure; add phase guards only through a dedicated spec because many are intentionally absent today.
- Tests: Missing: phase transitions for FIGHT/COMBAT_DONE/OPEN_MISSIONS/MAIN_MENU; `initialState` shape; FIGHT outside planning; COMBAT_DONE without a result.
