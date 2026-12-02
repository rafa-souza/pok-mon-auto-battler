---
id: SPEC-0002
title: Experience and player levels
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
blocks: [SPEC-0003, SPEC-0005]
tests:
  - src/test/rules.test.ts
  - src/test/start.test.ts
baseline:
  source: reverse-engineering
  requirements: [ECON-008, ECON-009, ECON-010]
  known_issues: [INC-007, INC-015, INC-021]
---

# SPEC-0002: Experience and player levels

## Purpose

Defines how the player gains XP (automatically after each fight and by paying gold) and how XP turns into levels up to the level-9 cap. The level drives shop odds and team size.

## User Outcome

The player grows stronger over a run: each fight gives 2 XP, 4 gold buys 4 more, and each level unlocks better shop tiers and a larger team.

## Scope

`BUY_XP` action; XP per round; `addXp` carry-over and cap; the `XP_TO_NEXT` table.

## Non-Goals

Shop odds per level (SPEC-0003); team-size enforcement (SPEC-0005); the XP bar rendering beyond what is listed under SPEC-0003.

## Flow

1. After each fight (`COMBAT_DONE`) the reducer calls `addXp(level, xp, 2)`.
2. At any time the player can `BUY_XP`: refused when gold < 4 or level >= 9; otherwise gold -4 and XP +4 through `addXp`.
3. `addXp` loops while XP >= `XP_TO_NEXT[level]`, carrying leftovers, and stops at level 9 where XP resets to 0.

## Data

| Constant | Value |
|---|---|
| `XP_COST` | 4 gold |
| `XP_PER_BUY` | 4 XP |
| `XP_PER_ROUND` | 2 XP after every combat |
| `MAX_LEVEL` | 9 |
| `XP_TO_NEXT` | `{1:2, 2:2, 3:6, 4:10, 5:20, 6:36, 7:56, 8:80}` (212 XP total from level 1 to 9) |

## UI Notes

Economy panel XP button and XP bar (see SPEC-0003 for the shop panel). The button and bar hard-code level 9 (INC-007).

## Acceptance Criteria

1. After every fight the player gains 2 XP (standard and mission). `addXp` with `XP_PER_ROUND` is tested (level 2 after one round, level 3 after two); the reducer applying it is not tested directly. [ECON-008 · implemented+tested · rules.test.ts, start.test.ts]
2. `BUY_XP` costs 4 gold and grants 4 XP. It is refused when gold < 4 or level >= 9 (the literal `9`, not `MAX_LEVEL`, INC-007). The reducer does not check the phase (INC-015). [ECON-009 · implemented · no test]
3. `addXp` carries XP over across several level-ups using `XP_TO_NEXT` (level 3 with 4 XP plus 4 -> level 4, xp 2), caps the level at 9 and resets XP to 0 at max level. [ECON-010 · implemented+tested · rules.test.ts]

## Open Questions

- IMP-ECON-01: are the XP numbers (4 gold for 4 XP, +2 per round) final?
- IMP-ECON-05: which actions (such as `BUY_XP`) should be legal in which phase?
- IMP-ECON-07: where should the XP curve live so a harness can sweep it?

## Prompt Notes

- Requirements: ECON-008, 009, 010.
- Entities: `level`, `xp`, `XP_TO_NEXT`, `addXp`, `BUY_XP` action.
- Approach: Baseline spec: no change.
- Structure: `src/game/rules.ts` (`addXp`, constants), `src/game/state.ts` (`BUY_XP`, `COMBAT_DONE`), `src/components/game/Panels.tsx`.
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules.
- Safeguards: Replace the literal 9 with `MAX_LEVEL` if touched; keep `addXp` pure.
- Tests: Missing: `BUY_XP` action tests (cost, refusal at gold < 4 and level 9), reducer applying +2 XP after a fight, phase-independent behaviour.
