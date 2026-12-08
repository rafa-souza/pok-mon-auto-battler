---
id: SPEC-0011
title: Round resolution, HP loss and game over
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
depends_on: [SPEC-0010, SPEC-0001, SPEC-0002, SPEC-0003]
blocks: []
tests:
  - src/test/bots.test.ts
baseline:
  source: reverse-engineering
  requirements: [FLOW-007, FLOW-008, FLOW-009, FLOW-010, FLOW-011, FLOW-012]
  known_issues: [INC-012]
---

# SPEC-0011: Round resolution, HP loss and game over

## Purpose

Defines what happens when a standard-mode fight ends: HP loss for the player, the strict order of updates at round end, the game-over conditions, the final placement shown, the round counter and the log message.

## User Outcome

After each fight the player loses HP only when they lose or draw, the round advances, and the run ends with a placement when the player is dead or the last bot has fallen.

## Scope

HP loss formula; round-end ordering; game-over conditions; placement; round counter; log messages.

## Non-Goals

Income and streak formulas (SPEC-0001); XP (SPEC-0002); shop refresh rules (SPEC-0003); mission HP and clear rules (missions domain); bot background fights (bots domain).

## Flow

Standard `COMBAT_DONE`, in order:
1. The player's unlocked shop returns to the pool.
2. Eliminated bots release their units and are cleared.
3. Surviving bots get income/XP and shop for round + 1.
4. Player streak updated; income (SPEC-0001) and XP +2 credited.
5. Shop kept (locked) or rerolled.
6. `round + 1`; `combat` and `opponent` cleared.
7. Game over when `hp <= 0` or no living bots remain.

## Data

HP loss: `stageDmg = 1 + floor(round/3)`. Loss = `stageDmg + sum of stars of the enemy survivors`; draw = `stageDmg`; win = 0; HP floored at 0.

`placement(state) = 1 + number of living bots`; game-over screen shows place 1 if `hp > 0`, else `placement`, and "rounds lasted" = `round - 1`.

Example logs: "You beat {name}! +{income} gold", "{name} won — you lost {n} HP. +{income} gold".

## UI Notes

Game-over screen with place and rounds lasted; `log` message shown to the player.

## Acceptance Criteria

1. Standard player HP loss: `stageDmg = 1 + floor(round/3)`. A loss costs `stageDmg + sum of stars of the enemy survivors`; a draw costs `stageDmg`; a win costs 0; HP is floored at 0. Numbers verified in source; untested. [FLOW-007 · implemented · no test]
2. Standard round end order: player's unlocked shop back to the pool, eliminated bots release units and are cleared, surviving bots get income/XP and shop for round + 1, player streak/income/XP +2, shop kept (locked) or rerolled, `round + 1`, `combat`/`opponent` cleared. Verified in source. [FLOW-008 · implemented · no test]
3. Game over (standard) when `hp <= 0` or there are no living bots. [FLOW-009 · implemented · no test]
4. `placement(state) = 1 + number of living bots`; the game-over screen shows place 1 if `hp > 0`, else `placement`, and "rounds lasted" = `round - 1`. [FLOW-010 · implemented · no test]
5. The round counter starts at 1 and goes up by 1 per standard `COMBAT_DONE` (tested: round 12 after 11 rounds). [FLOW-011 · implemented+tested · bots.test.ts]
6. `log` holds a single user-facing English message, for example "You beat {name}! +{income} gold" or "{name} won — you lost {n} HP. +{income} gold". [FLOW-012 · implemented · no test]

## Open Questions

- Is the HP-loss curve (`1 + floor(round/3)` plus enemy survivor stars) final? (not recorded in implicit-decisions.md)
- IMP-ECON-08: should bots shop before the player in the round-end order?
- IMP-FLOW-02: should round resolution run automatically on a timer for online play?

## Prompt Notes

- Requirements: FLOW-007..012.
- Entities: `hp`, `round`, `placement`, `log`, `opponent`, bots.
- Approach: Baseline spec: no change.
- Structure: `src/game/state.ts` (`COMBAT_DONE`, `placement`), `src/components/game/Game.tsx` (game-over screen).
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules.
- Safeguards: Keep the round-end order unchanged unless decided; it determines pool draw order and therefore determinism.
- Tests: Missing: HP loss for win/draw/loss and floor at 0; game over conditions; placement; round-end order; log messages.
