---
id: SPEC-0004
title: Buying, selling and the shared unit pool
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
depends_on: [SPEC-0003]
blocks: [SPEC-0006, SPEC-0008]
tests:
  - src/test/rules.test.ts
  - src/test/shopdrop.test.ts
  - src/test/digivolution.test.ts
  - src/test/bots.test.ts
baseline:
  source: reverse-engineering
  requirements: [ECON-014, ECON-015, ECON-016, ECON-017, ECON-018, ECON-019]
  known_issues: [INC-015]
---

# SPEC-0004: Buying, selling and the shared unit pool

## Purpose

Defines the shared pool of unit copies, what a unit is worth in pool copies, how the player buys from the shop and sells back for gold, and the conservation invariant of the pool.

## User Outcome

The player can buy any affordable shop unit into free bench space (or to complete a merge), sell units for a refund, and trust that copies are drawn from one finite pool shared with the 7 bots.

## Scope

`makePool`; `POOL_SIZE`; `starCopies`; pool conservation; `BUY` (phases, cost, bench-full rule); `SELL` refund and pool return.

## Non-Goals

Merge mechanics after a buy (SPEC-0008); drop target placement (SPEC-0006); bot buying (bots domain).

## Flow

1. `BUY {index}` in `planning` or `combat`: needs a non-null slot and gold >= cost; needs a free bench slot, unless the player already owns >= 2 one-star copies of that defId (a merge will free space). Gold -cost, slot `null`, new unit `{uid: "p<nextUid>", star: 1}`, `nextUid + 1`, then `mergeUnits`.
2. A full bench with no merge available is refused with `log = "Bench is full"`.
3. `SELL {from}` refunds `sellValue(cost, star)` and returns `starCopies(star)` to the pool; bench units can be sold in any phase, board units only in `planning`.

## Data

| Cost | `POOL_SIZE` copies per line |
|---|---|
| 1 | 30 |
| 2 | 25 |
| 3 | 18 |
| 4 | 10 |
| 5 | 9 |

Pool total from the roster cost distribution (14/13/14/14/10 lines): 14x30 + 13x25 + 14x18 + 14x10 + 10x9 = 1227 copies (derived; cost distribution from notes only).

`starCopies(star)`: 1 -> 1, 2 -> 3, 3 -> 9. `sellValue(cost, star)`: 1 star = cost; 2 star = cost*3 - 1; 3 star = cost*9 - 1.

## UI Notes

Shop slots can be clicked or dragged to buy; selling is done from the board or bench through the existing drag/sell UI (see presentation domain).

## Acceptance Criteria

1. The shared pool starts with `POOL_SIZE[cost]` copies (30/25/18/10/9) of every roster id (`makePool`). [ECON-014 · implemented+tested · rules.test.ts]
2. A unit represents `starCopies(star)` pool copies: 1 star = 1, 2 star = 3, 3 star = 9 (used by the conservation test). [ECON-015 · implemented+tested · bots.test.ts]
3. Pool conservation invariant (standard mode): pool counts + non-null shop slots + sum of starCopies of the player's bench and board + sum of starCopies of all bot units = initial pool total at all times, and no pool count goes negative. Tested only with a passive player who just fights (seeds 1, 7, 42 over 16 rounds). [ECON-016 · implemented+tested · bots.test.ts]
4. `BUY {index}` is allowed only in `planning` and `combat`; needs a non-null slot, gold >= cost (1..5) and a free bench slot unless >= 2 one-star copies are owned (bench + board). On success gold -cost, slot `null`, new unit `{uid: "p<nextUid>", star: 1}`, `nextUid + 1`, then `mergeUnits`. Placement and merge are tested; gold deduction, slot clearing and the combat-phase case are untested. [ECON-017 · implemented+tested · shopdrop.test.ts, digivolution.test.ts]
5. Buying with a full bench and no merge available is refused with `log = "Bench is full"`. [ECON-018 · implemented · no test]
6. `SELL {from}` refunds `sellValue(cost, star)` (1 star = cost, 2 star = cost*3 - 1, 3 star = cost*9 - 1) and returns the unit's `starCopies` to the pool. Bench units can be sold in any phase; board units only in `planning`. `sellValue` is tested (sellValue(3,1)=3, sellValue(1,2)=2); the `SELL` action is not. [ECON-019 · implemented+tested · rules.test.ts]

## Open Questions

- IMP-ECON-01: the 2-star/3-star sell value (copies x cost - 1) copies TFT; is it final?
- IMP-ECON-05: should `BUY` stay legal during `combat` (it can merge mid-replay, INC-015)?
- IMP-BOARD-02: should two 2-star units plus a bought 1-star count as completing a merge? (Today only >= 2 one-star copies do.)
- IMP-ECON-07: where should pool sizes live?

## Prompt Notes

- Requirements: ECON-014..019.
- Entities: Pool (record by roster id), `UnitInst`, `nextUid`, `starCopies`, `sellValue`.
- Approach: Baseline spec: no change.
- Structure: `src/game/rules.ts` (`makePool`, `POOL_SIZE`, `starCopies`, `sellValue`), `src/game/state.ts` (`BUY`, `SELL`), `src/game/bots.ts` (pool use).
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules.
- Safeguards: Every code path that creates or destroys a unit must keep the conservation invariant (ECON-016).
- Tests: Missing: `BUY` gold/slot assertions and combat-phase buy; bench-full refusal; `SELL` action (refund, pool return, board-only-in-planning); conservation with a player who buys, sells and merges.
