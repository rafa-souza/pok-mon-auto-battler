---
id: SPEC-0021
title: Seven AI tamers, fair economy and level curve
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: []
blocks: [SPEC-0022, SPEC-0023]
tests:
  - src/test/bots.test.ts
baseline:
  source: reverse-engineering
  requirements: [BOT-001, BOT-002, BOT-003, BOT-004, BOT-005, BOT-006, BOT-019, BOT-020]
  known_issues: [INC-034, INC-052]
---

# SPEC-0021: Seven AI tamers, fair economy and level curve

## Purpose

Baseline of the standard-mode lobby: 7 AI "tamers" inside `GameState.bots` that play by the same economy and pool rules as the player. Code: `src/game/bots.ts`, `src/game/state.ts` (`newGame`). Shopping/placement is SPEC-0022; bot-vs-bot fights and elimination are SPEC-0023.

## User Outcome

The player competes against seven opponents with different skill who earn gold, level up and draw from the same shared pool, without cheating.

## Scope

- Bot shape, roster and skills, income and XP, level curve, XP buying, spend rule, pool mutation, rng source.

## Non-Goals

- Shop buying, packing, placement (SPEC-0022).
- Fights, damage and elimination (SPEC-0023).

## Flow

`newGame` creates 7 bots (100 HP, 5 gold, level 1) which shop once in round 1. Every round each surviving bot receives `roundIncome(gold, streak)` and `XP_PER_ROUND`, buys XP toward `desiredLevel`, then shops.

## Data

`Bot = {name, hp, skill (0..1), gold, level, xp, streak, bench: (UnitInst|null)[9], board: Placed[], nextUid}`.

| Index | Name | `skill` = 0.35 + ((i x 37) mod 60)/100 | Level-curve shift (round >= 4) | Extra rolls |
|---|---|---|---|---|
| 0 | Taichi | 0.35 | -1 (<= 0.4) | 0 |
| 1 | Yamato | 0.72 | 0 | +1 (> 0.55) |
| 2 | Sora | 0.49 | 0 | 0 |
| 3 | Koushiro | 0.86 | +1 (>= 0.75) | +2 (> 0.8) |
| 4 | Mimi | 0.63 | 0 | +1 |
| 5 | Jou | 0.40 (float 0.3999...) | -1 | 0 |
| 6 | Takeru | 0.77 | +1 | +1 |

Desired level by round: 1 -> 1, 2 -> 2, 3-4 -> 3, 5-7 -> 4, 8-11 -> 5, 12-16 -> 6, 17-22 -> 7, 23-28 -> 8, 29+ -> 9.

## UI Notes

None here; bots appear in the lobby list (an eliminated bot shows as "Out").

## Acceptance Criteria

1. `Bot = {name, hp, skill (0..1), gold, level, xp, streak, bench: (UnitInst|null)[9], board: Placed[], nextUid}`. [BOT-001 · implemented]
2. There are 7 bots with the names and skills in the Data table. Each starts with 100 HP, 5 gold and level 1, and shops once during `newGame` (round 1). Tested: level 1, gold in [0,5], board size in [1, level] at start. [BOT-002 · implemented+tested · bots.test.ts]
3. Bots use the player's economy: each surviving bot gets `roundIncome(gold, streak)` and `XP_PER_ROUND` every round (`incomeAndXp`); units cost `cost(defId)` and come out of the shared pool; no free units, no cheating. Copy conservation is tested; "same gold and xp costs" (the test title) is not asserted. [BOT-003 · implemented+tested · bots.test.ts · INC-052]
4. `desiredLevel(round, skill)` follows the level table; from round 4 the round looked up is shifted by +1 for skill >= 0.75 and by -1 for skill <= 0.4. Tested only via upper bounds: max level <= 6 at round 12, <= 7 at round 17. [BOT-004 · implemented+tested · bots.test.ts]
5. Bots buy XP (4 gold for 4 XP) while below the desired level and while `canSpend` allows it. [BOT-005 · implemented]
6. `canSpend(gold, price, round, urgent)` needs gold >= price. In rounds <= 3, or when urgent (the buy completes a merge), it may spend freely; otherwise it must keep `gold - price >= min(50, floor(gold/10) x 10)`, i.e. it does not drop below its current interest bracket. [BOT-006 · implemented]
7. Bot shopping mutates the pool object passed in; the reducer always passes a fresh copy, so the reducer stays pure overall. [BOT-019 · implemented · INC-034]
8. All bot randomness comes from the reducer's seeded rng (a stream shared with the player's shop roll). [BOT-020 · implemented]

## Open Questions

- IMP-BOT-01: Should players get difficulty settings, given that difficulty comes from `skill` only?
- IMP-BOT-02: Are the names (Adventure DigiDestined) and fixed skills 0.35-0.86 final?
- IMP-BOT-03: Is "save for interest after round 3 and level by a fixed curve" intended long term?
- INC-034: Should pool mutation be made explicit rather than relying on the caller copying?
- INC-052: Should the bots test assert the gold/xp costs it is titled for?

## Prompt Notes

- Requirements: BOT-001..006, 019, 020.
- Entities: `Bot`, bot skill, `desiredLevel`, `canSpend`.
- Approach: bots reuse player economy functions; difficulty is a single `skill` number.
- Structure: `src/game/bots.ts`, `src/game/state.ts` (`newGame`), `src/game/rules.ts` (`roundIncome`).
- Operations: `makeBot`, `incomeAndXp`, `buyXp`, `canSpend`, `desiredLevel`.
- Norms: determinism: all randomness from the reducer's seeded rng; no `Math.random`; pool copied before bot shopping.
- Safeguards: no free units; conservation of copies in the pool.
- Tests: no assertion of exact desired-level values, `canSpend`, XP buying, income parity, or the bot starting HP 100.
