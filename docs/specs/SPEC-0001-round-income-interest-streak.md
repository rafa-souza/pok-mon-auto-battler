---
id: SPEC-0001
title: Round income, interest and streak bonus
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
depends_on: []
blocks: [SPEC-0002, SPEC-0003, SPEC-0011]
tests:
  - src/test/rules.test.ts
  - src/test/start.test.ts
baseline:
  source: reverse-engineering
  requirements: [ECON-001, ECON-002, ECON-003, ECON-004, ECON-005, ECON-006, ECON-007, ECON-024, ECON-025, ECON-028, ECON-029]
  known_issues: [INC-009, INC-013, INC-021]
---

# SPEC-0001: Round income, interest and streak bonus

## Purpose

Defines the gold economy of a run: starting gold, when income is paid, how interest and win/loss streak bonuses are computed, and how the UI previews them. Rules live in `src/game/rules.ts` (`roundIncome`, `interest`, `streakBonus`) and are applied in the reducer's `COMBAT_DONE` (`src/game/state.ts`). Mission mode uses the same economy.

## User Outcome

The player starts with 5 gold, earns a predictable income after every fight, is rewarded for holding gold (interest) and for long win or loss streaks, and sees a next-income preview in the economy panel.

## Scope

Start-of-game gold/level/HP/XP values; income timing; interest; streak bonus; streak update after a fight (player, bot opponent, bot-vs-bot); absence of a win bonus; gold cap; the UI income preview; equivalence in mission mode.

## Non-Goals

XP and levelling (SPEC-0002); shop, reroll, lock (SPEC-0003); buying and selling (SPEC-0004); HP loss and round end ordering beyond income (SPEC-0011).

## Flow

1. `NEW_GAME` builds the start state (gold 5, level 1, 0 XP, HP 100, streak 0, round 1).
2. The player buys, rerolls, levels and fights; no income arrives before the first fight.
3. At `COMBAT_DONE` the reducer updates the streak with `nextStreak` and credits `roundIncome(gold before income, streak after the fight)`.
4. The economy panel previews the next income from the current gold and the current streak.

## Data

| Constant | Value | Meaning |
|---|---|---|
| `START_GOLD` | 5 | Gold at the start of a standard game or mission |
| `START_LEVEL` | 1 | Starting level |
| `START_HP` | 100 | Starting HP (standard mode; missions override it) |
| `BASE_INCOME` | 5 | Base gold per round |
| `MAX_INTEREST` | 5 | Interest cap (reached at 50 gold) |

Streak bonus: abs(streak) >= 3 -> +1, >= 5 -> +2, >= 7 -> +3, otherwise 0. Interest: `min(5, floor(gold/10))`. Round income: `5 + interest(gold) + streakBonus(streak)`.

State fields involved: `gold`, `level`, `xp`, `hp`, `streak` (positive = win streak, negative = loss streak), `round`.

## UI Notes

Economy panel (`Panels.tsx` `Economy`) shows next income as `BASE_INCOME + interest(gold) + streakBonus(current streak)`, with tooltips "+1 gold per 10 held (max 5)" and next streak steps `[3,5,7]`. These numbers are partly hard-coded in the UI.

## Acceptance Criteria

1. A new standard game (`NEW_GAME`) starts with 5 gold, level 1, 0 XP, 100 HP, streak 0, round 1, an empty 9-slot bench and an empty board. Only gold and level are asserted by tests; HP, round and XP are not. [ECON-001 · implemented+tested · start.test.ts]
2. The player gets no income before the first fight. Income is credited only in `COMBAT_DONE`, in both standard and mission mode. [ECON-002 · implemented · no test]
3. Round income = 5 + `interest(gold)` + `streakBonus(streak)`. The reducer passes the gold held before income and the streak after the fight just played. Formula values are tested (gold 30, streak 0 -> 8; gold 50, streak -5 -> 12); the reducer's argument choice is verified in source only. [ECON-003 · implemented+tested · rules.test.ts]
4. Interest = `min(5, floor(gold/10))`: +1 per 10 gold held, capped at +5 from 50 gold (9 -> 0, 27 -> 2, 80 -> 5). [ECON-004 · implemented+tested · rules.test.ts]
5. Streak bonus applies to win and loss streaks alike: abs(streak) >= 3 -> +1, >= 5 -> +2, >= 7 -> +3, otherwise 0 (2 -> 0, 3 -> 1, 4 -> 1, 5 -> 2, 7 -> 3, 10 -> 3, -4 -> 1, -7 -> 3). [ECON-005 · implemented+tested · rules.test.ts]
6. `nextStreak`: a win sets the streak to `streak + 1` if it was positive, else 1. A loss or a draw sets it to `streak - 1` if it was negative, else -1. This is the same for the player, the player's bot opponent and bot-vs-bot fights (a draw counts as a loss for both sides). Verified in source; the notes' claim of an asymmetry was refuted (INC-013). [ECON-006 · implemented · no test]
7. There is no gold bonus for winning a round. [ECON-007 · implemented · no test]
8. Gold has no upper cap (no cap found in the reducer). [ECON-024 · implemented · no test]
9. The UI economy preview shows next income using the current streak, while the reducer uses the streak after the fight, so the preview is wrong when the fight changes the streak bracket (for example a win that ends a loss streak). Tooltip numbers `[3,5,7]` and "max 5" are hard-coded, not derived from `rules.ts` (INC-009, INC-021). [ECON-025 · partial · no test]
10. Mission mode uses exactly the same economy: start gold 5, income, interest, streak, XP, shop, lock and reroll. [ECON-028 · implemented · no test]
11. The Lovable plan statement "reroll 2g, buy XP 4g, interest, win/loss streaks, levels raise team size" matches the code (doc and code agree). [ECON-029 · implemented · no test]

## Open Questions

- IMP-ECON-01: are the base income, interest and streak numbers final or placeholders to tune?
- IMP-ECON-02: is the absence of a win bonus an intentional deviation from TFT?
- IMP-ECON-03: should a draw break or keep a streak instead of counting as a loss?
- IMP-ECON-06: is the order "gold before income, streak after the fight" confirmed, and should the UI preview (INC-009) be fixed?
- IMP-ECON-07: where should balance tables live so a harness can sweep them?

## Prompt Notes

- Requirements: ECON-001..007, 024, 025, 028, 029 hold as listed in Acceptance Criteria.
- Entities: GameState gold/level/xp/hp/streak/round; `roundIncome`, `interest`, `streakBonus`, `nextStreak`.
- Approach: Baseline spec: no change. Any future edit keeps rules in `rules.ts` and the UI derives its numbers from the same helpers.
- Structure: `src/game/rules.ts`, `src/game/state.ts` (`initialState`, `newGame`, `COMBAT_DONE`, `finishMission`), `src/components/game/Panels.tsx` (`Economy`).
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules.
- Safeguards: Do not change the order of streak update and income (IMP-ECON-06) without a decision; do not add a win bonus here.
- Tests: Missing: reducer-level test of income with streak-after-fight; start state HP/round/XP; draw counts as loss for streak; no-income-before-first-fight; UI preview vs reducer mismatch.
