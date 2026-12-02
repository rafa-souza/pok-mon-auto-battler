---
id: SPEC-0003
title: Shop, odds, reroll and lock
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
depends_on: [SPEC-0001, SPEC-0002]
blocks: [SPEC-0004, SPEC-0011]
tests:
  - src/test/rules.test.ts
baseline:
  source: reverse-engineering
  requirements: [ECON-011, ECON-012, ECON-013, ECON-020, ECON-021, ECON-022, ECON-023, ECON-026, ECON-027]
  known_issues: [INC-015, INC-007, INC-021]
---

# SPEC-0003: Shop, odds, reroll and lock

## Purpose

Defines the 5-slot shop: how tiers are drawn per player level, how ids are picked from the shared pool, rerolling, locking, how the shop is refreshed at round end, and the order in which bots and the player draw from the pool.

## User Outcome

Each round the player sees five offers weighted by their level, can pay 2 gold to reroll, and can lock the shop to keep it for the next round.

## Scope

Shop size and slots; `SHOP_ODDS`; `rollCost`/`rollShop` including fallback to lower costs; `REROLL`; `TOGGLE_LOCK`; shop refresh at `COMBAT_DONE`; first-shop ordering at `NEW_GAME`; shop UI (odds panel, unaffordable slots).

## Non-Goals

Buying and selling (SPEC-0004); pool initialisation and conservation (SPEC-0004); bot shopping strategy (bots domain).

## Flow

1. `NEW_GAME`: the 7 bots shop once (round 1) from the same rng stream, then the player's first shop is rolled.
2. `REROLL`: gold -2; non-null shop ids return to the pool, a new shop is rolled at the current level, the seed advances and the shop unlocks.
3. `TOGGLE_LOCK` flips `locked`.
4. `COMBAT_DONE`: unlocked player shop returns to the pool -> eliminated bots release units -> surviving bots get income/XP and shop -> the player's new shop is rolled at the level reached after this round's XP. A locked shop is kept as is (bought slots stay `null`) and stays locked.

## Data

`REROLL_COST` = 2, `SHOP_SIZE` = 5. A slot is a roster id or `null`.

`SHOP_ODDS` (% per cost 1..5):

| Level | 1g | 2g | 3g | 4g | 5g |
|---|---|---|---|---|---|
| 1 | 100 | 0 | 0 | 0 | 0 |
| 2 | 100 | 0 | 0 | 0 | 0 |
| 3 | 75 | 25 | 0 | 0 | 0 |
| 4 | 55 | 30 | 15 | 0 | 0 |
| 5 | 45 | 33 | 20 | 2 | 0 |
| 6 | 30 | 40 | 25 | 5 | 0 |
| 7 | 19 | 30 | 40 | 10 | 1 |
| 8 | 15 | 20 | 32 | 30 | 3 |
| 9 | 10 | 17 | 25 | 33 | 15 |

## UI Notes

Shop panel (`Panels.tsx` `Shop`, `ShopOdds`): shows odds for the current and next level with deltas and an XP bar toward `XP_TO_NEXT[level]` (hidden at level 9, hard-coded). Unaffordable slots are clickable but `aria-disabled`; only affordable slots can be dragged.

## Acceptance Criteria

1. The shop has 5 slots; a slot holds a roster id or `null` (bought, or nothing could be drawn). The slot count is not asserted by tests. [ECON-011 · implemented · no test]
2. Shop odds per level follow the `SHOP_ODDS` table; each row sums to 100. The level-9 row and every row's sum are tested; other rows are not checked one by one. [ECON-012 · implemented+tested · rules.test.ts]
3. `rollShop(level, pool, rng)` draws a cost tier per slot (`rollCost`: `rng.next()*100` walked through the row, falling back to cost 1), then picks uniformly (`rng.int`) among roster ids of that cost with copies left; if none, it tries lower costs; if nothing is left, the slot is `null`. Each drawn id takes one copy from the pool and the function mutates the pool passed in. Only determinism is tested (same seed 7 -> same shop); fallback and depletion are untested. [ECON-013 · implemented+tested · rules.test.ts]
4. `REROLL` costs 2 gold, returns every non-null shop id to the pool (+1 each), rolls a new shop at the current level, advances the seed and unlocks the shop. There is no phase check (INC-015). [ECON-020 · implemented · no test]
5. `TOGGLE_LOCK` flips `locked` in any phase. At `COMBAT_DONE` a locked shop is kept as is (bought slots stay `null`) and stays locked until toggled or rerolled. An unlocked shop returns its ids to the pool and a new shop is rolled at the level reached after this round's XP. [ECON-021 · implemented · no test]
6. Order at `COMBAT_DONE` (standard): player's unlocked shop back to the pool -> eliminated bots release their units -> surviving bots get income/XP and shop -> the player's new shop is rolled, so bots draw from the pool before the player does. Verified in source. [ECON-022 · implemented · no test]
7. At `NEW_GAME` the 7 bots shop once (round 1) from the same rng stream before the player's first shop is rolled. [ECON-023 · implemented · no test]
8. The UI shop panel shows odds for the current level and the next level with deltas, and an XP bar toward `XP_TO_NEXT[level]`; it is hidden at level 9 (hard-coded, INC-007). [ECON-026 · implemented · no test]
9. The UI lets the player click a shop slot they cannot afford (only `aria-disabled`); the reducer rejects the buy. A slot can only be dragged when affordable. [ECON-027 · implemented · no test]

## Open Questions

- IMP-ECON-04: should a locked shop auto-unlock after one round, like TFT?
- IMP-ECON-05: which shop actions (reroll, lock) should be legal per phase?
- IMP-ECON-07: where should the odds table live so a harness can sweep it?
- IMP-ECON-08: is it fair that bots shop before the player and see the player's returned shop units; online, who draws first from a shared pool?

## Prompt Notes

- Requirements: ECON-011, 012, 013, 020..023, 026, 027.
- Entities: Shop slots, `SHOP_ODDS`, shared pool, `locked`, rng seed.
- Approach: Baseline spec: no change. Keep draw order (bots first) unless a decision changes it.
- Structure: `src/game/rules.ts` (`SHOP_ODDS`, `rollCost`, `rollShop`), `src/game/state.ts` (`REROLL`, `TOGGLE_LOCK`, `COMBAT_DONE`, `newGame`, `finishMission`), `src/components/game/Panels.tsx`.
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules. `rollShop` mutates the pool: callers must pass the state's pool copy.
- Safeguards: Do not use Math.random; keep the seed advance on every random action.
- Tests: Missing: reroll action (cost, pool return, unlock), lock persistence across rounds, `rollShop` fallback to lower costs and depletion to `null`, draw order at `COMBAT_DONE`, per-level odds rows.
