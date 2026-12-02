---
id: SPEC-0025
title: "Mission run: start, stage progression and HP loss"
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0024]
blocks: [SPEC-0026]
tests:
  - src/test/missions.test.ts
baseline:
  source: reverse-engineering
  requirements: [MSN-003, MSN-014, MSN-015, MSN-016, MSN-020]
  known_issues: [INC-016]
---

# SPEC-0025: Mission run: start, stage progression and HP loss

## Purpose

Defines the state-machine behaviour of a mission run: `startMission`, mission `FIGHT`, and `finishMission` in `src/game/state.ts`, using `missionHp` and the star multipliers from `src/game/missions.ts`. Enemy squads come from SPEC-0024; the standard economy, shop and combat are covered by their own specs.

## User Outcome

The player fights a fixed enemy squad per stage with the normal shop economy, loses HP on defeat, repeats failed stages and clears the mission by beating the last stage.

## Scope

- `startMission(id, star, seed)` initial state
- HP loss formula and star multipliers
- Stage advance, repeat, game over and cleared states
- Economy between stages and the `round` counter
- Combat seed handling in mission `FIGHT`

## Non-Goals

- Enemy squad content (SPEC-0024)
- Recording the clear (SPEC-0026)
- Bots (none exist in mission mode)

## Flow

1. `startMission` builds a planning state: mode `mission`, stage 0, gold 5, level 1, HP by star, fresh pool and shop, no bots.
2. The player buys and places units, then presses Fight; `FIGHT` simulates against `missionBoard` using the current seed unchanged.
3. `finishMission` applies income/streak/XP, then: win -> next stage (or `over` + cleared on the last); loss or draw -> same stage and HP loss; HP <= 0 -> `over`, not cleared.

## Data

| Star | Player HP | HP-loss multiplier |
|---|---|---|
| 1 | 100 | x1 |
| 2 | 70 | x1.35 (ceil) |
| 3 | 50 | x1.65 (ceil) |

HP loss: `stageDmg = 2 + floor(stage/2)`; loss = `stageDmg + sum(enemy survivor stars)`; draw = `stageDmg`; then multiplied by the star multiplier and rounded up. A win costs nothing. State fields used: `mode`, `phase`, `stage`, `hp`, `gold`, `level`, `seed`, `missionCleared`, `round` (not incremented).

## UI Notes

Game header shows "Stage n/total" in mission mode (SPEC-0029); the game-over screen shows cleared or failed (SPEC-0026).

## Acceptance Criteria

1. `startMission(id, star, seed)` yields phase `planning`, mode `mission`, stage 0, gold 5, level 1, `hp = missionHp(star)` = 100 / 70 / 50, a fresh pool and shop, and no bots. The start/fight flow is tested; HP values are not asserted. [MSN-003 · implemented+tested (HP values not asserted) · missions.test.ts]
2. Mission HP loss = (`2 + floor(stage/2)` + sum of enemy survivor stars) on a loss, `2 + floor(stage/2)` on a draw, nothing on a win, multiplied by x1 / x1.35 / x1.65 and rounded up by star. Only "hp decreases" is tested. [MSN-014 · implemented · missions.test.ts (partial)]
3. A win advances to the next stage; a win on the last stage gives phase `over` with `missionCleared = true` and log "<boss> is defeated."; a loss or draw repeats the same stage; HP <= 0 gives phase `over` with `missionCleared = false`. Tested: a win advances stage 0 to 1 and a loss repeats stage 0. [MSN-015 · implemented+tested · missions.test.ts]
4. Between stages the economy runs as in standard mode (income, streak, XP +2, shop roll or lock); `round` is not incremented in mission mode. [MSN-016 · implemented · none]
5. Mission `FIGHT` uses the current state seed as the combat seed without advancing it, so `finishMission` rolls the next shop from the same seed (correlated streams, INC-016). [MSN-020 · implemented · none]

## Open Questions

- IMP-MSN-01: should missions reuse the full TFT economy with no bots?
- IMP-MSN-02: are the HP/multiplier numbers final design or placeholders?
- Is the shared seed between combat and shop roll intended (INC-016)?
- Is `round` staying constant in mission mode relied on by any UI or log?

## Prompt Notes

- Requirements: Deterministic mission state machine; HP and stage rules as in ACs.
- Entities: `GameState` (mode, stage, hp, missionCleared), mission star, seed.
- Approach: Keep `finishMission` pure; HP numbers come from `missions.ts` helpers.
- Structure: `src/game/state.ts` (`startMission`, `FIGHT`, `finishMission`), `src/game/missions.ts` (`missionHp`); `src/test/missions.test.ts`.
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test.
- Safeguards: No `Math.random`; seed handling must stay deterministic; no I/O in the reducer.
- Tests: Missing: exact HP values per star (MSN-003), the HP-loss formula and rounding (MSN-014), finale clear and HP <= 0 game over, economy between stages (MSN-016), seed reuse (MSN-020).
