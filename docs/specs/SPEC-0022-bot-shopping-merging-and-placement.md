---
id: SPEC-0022
title: Bot shopping, merging, roster packing and placement
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0021]
blocks: [SPEC-0023]
tests:
  - src/test/bots.test.ts
baseline:
  source: reverse-engineering
  requirements: [BOT-007, BOT-008, BOT-009, BOT-010, BOT-011, BOT-012, BOT-013]
  known_issues: [INC-004, INC-005]
---

# SPEC-0022: Bot shopping, merging, roster packing and placement

## Purpose

Baseline of how a bot spends its turn in `src/game/bots.ts`: how many rerolls, which shop slot to buy, when to sell, how to merge, which units go on the board and where they stand. Bot level/economy is SPEC-0021.

## User Outcome

Bots build coherent boards: they chase pairs and merges, draft fields, keep a front line and a back line, and stay within the unit limits.

## Scope

- Roll count, greedy `offerValue`, roster cap and selling, local merge, `pack`, starters, placement rows, returning unsold slots.

## Non-Goals

- Level curve and spend rule (SPEC-0021).
- Fights and elimination (SPEC-0023).
- Digivolution events for bots (none are produced).

## Flow

1. `shopBot` rolls up to `maxRolls` times (reroll costs 2).
2. Each roll: buy the best-valued slot if worth it; merge; `pack` after every purchase.
3. Unbought shop slots return to the pool; board and bench are placed.

## Data

`maxRolls = min(6, (gold >= 20 ? 4 : 1) + (hungry ? 2 : 0) + (skill > 0.8 ? 2 : skill > 0.55 ? 1 : 0))`; `hungry` = owns exactly 2 copies of some defId/star below 3-star.

`offerValue = pairValue + traitValue + roleValue + cost`:

| Term | Value |
|---|---|
| pairValue | 120 if >= 2 two-stars of that line owned; 90 if >= 2 one-stars; 36 if one 1-star; 24 if one 2-star |
| traitValue | +14 per field whose count rises; +46 if a threshold is crossed; +10 if the field was present but not crossed |
| roleValue | +28 first front-liner when none; +22 first backliner (range >= 3) when none; -12 when >= 5 units, fronts >= backs + 3 and the candidate is a front-liner |

Worth buying if it completes a merge, OR units < 3, OR value >= 18 when `units < level`, else value >= 32.

Roster cap = level + 9. Strength = `star x 100 + cost`. Starters: `level` units chosen greedily by `(tier+1) x 36` per active field + `star x 48` + `cost x 3` + roleValue.

Placement rows: range >= 3 -> row 3; range 2 -> row 2; else row 0. Overflow: row 0 -> row 1; other rows -> row - 1, cascading. Columns via `spreadCols` (default col 3).

## UI Notes

None — rule-only (the bot board is only visible during fights).

## Acceptance Criteria

1. Rolls per turn follow the `maxRolls` formula; a reroll costs 2; the loop stops on the last roll or when gold < 3. [BOT-007 · implemented]
2. Buying is greedy: pick the shop slot with the highest `offerValue` (Data table), and buy only when "worth it" (completes a merge, or fewer than 3 units, or value >= 18 while filling, else >= 32). [BOT-008 · implemented]
3. Roster cap is level + 9. When full and the buy does not complete a merge, the bot sells its weakest unpaired unit (cheapest 1-star whose defId-star count is < 2). [BOT-009 · implemented]
4. Bots merge 3-of-a-kind with a local `mergeList`; no digivolution events are produced. Tested only indirectly through copy conservation. [BOT-010 · implemented+tested · bots.test.ts · INC-004]
5. After every purchase `pack` ranks units by strength, keeps up to the roster cap, sells the overflow (gold at `sellValue`, copies back to the pool), picks `level` starters by the greedy score, and puts the rest on the bench. Board size 1..level at start is tested. [BOT-011 · implemented+tested · bots.test.ts]
6. Bot placement: range >= 3 -> row 3, range 2 -> row 2, else row 0; overflow spills (row 0 -> row 1, other rows -> row - 1, cascading); columns spread with `spreadCols` (default col 3); order is deterministic (strength, then uid). [BOT-012 · implemented · INC-005]
7. Shop slots the bot does not buy go back to the pool (`returnUnsold`). Tested via copy conservation. [BOT-013 · implemented+tested · bots.test.ts]

## Open Questions

- IMP-BOT-04: Is valuing pairs/merges (120/90) far above synergy (46) the intended balance target?
- INC-004: Should bot merging reuse the player's `mergeUnits`?
- INC-005: Should bot and mission placement share one spill rule?

## Prompt Notes

- Requirements: BOT-007..013.
- Entities: shop slots, `UnitInst`, `Placed`, `offerValue`, strength.
- Approach: greedy scoring; deterministic ordering (strength, then uid).
- Structure: `src/game/bots.ts` (`shopBot`, `buyFromShop`, `offerValue`, `mergeList`, `pack`, `pickStarters`, `place`, `spreadCols`, `weakestUnpaired`, `returnUnsold`).
- Operations: `shopBot`.
- Norms: seeded rng only; deterministic order; pool conservation.
- Safeguards: never exceed roster cap; board size within level; unsold slots return to pool.
- Tests: no tests for `offerValue` weights, the worth-it thresholds, `maxRolls`, selling weakest unpaired, or the placement rows.
