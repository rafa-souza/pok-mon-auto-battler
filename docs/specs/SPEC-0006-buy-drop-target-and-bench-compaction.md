---
id: SPEC-0006
title: Buying onto a drop target and bench compaction
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - AGENTS.md
  - roadmap.md
  - .lovable/plan
related_decisions: []
depends_on: [SPEC-0004, SPEC-0005]
blocks: []
tests:
  - src/test/shopdrop.test.ts
  - src/test/digivolution.test.ts
baseline:
  source: reverse-engineering
  requirements: [BOARD-009, BOARD-010, BOARD-011]
  known_issues: []
---

# SPEC-0006: Buying onto a drop target and bench compaction

## Purpose

Defines where a bought unit lands: the first free bench slot by default, or a drop target when the player drags a shop card onto a board tile or bench slot, and how a bench-full buy that completes a merge is compacted.

## User Outcome

Dragging a shop unit onto the board or a bench slot buys it and puts it there, falling back to the bench when the team is already full.

## Scope

`BUY` without `to`; `BUY` with `to`; recursive `MOVE`; bench-full merge buy and `compactBench`.

## Non-Goals

Shop affordability and bench-full refusal (SPEC-0004); merge mechanics (SPEC-0008); drag visuals (presentation domain).

## Flow

1. `BUY {index}` without `to`: unit goes to the first free bench slot, then merges.
2. `BUY {index, to}`: after purchase and any merge, if the new unit still exists on the bench and `to` is empty, the reducer calls itself with `MOVE` from its bench slot to `to`.
3. If that `MOVE` is refused (team full), the unit stays on the bench and the move's log message is kept.
4. If the bench is full and the buy completes a merge, the unit is appended past the end, merged, then the bench is compacted (units shift left, holes go to the end).

## Data

`BUY` action shape: `{type:"BUY", index, to?: Loc}`. See SPEC-0005 for `Loc`.

## UI Notes

Drag a shop card onto a tile or bench slot (presentation domain).

## Acceptance Criteria

1. `BUY` without `to` puts the unit in the first free bench slot (then merges). [BOARD-009 · implemented+tested · digivolution.test.ts]
2. `BUY` with a drop target `to`: after purchase and any merge, if the new unit still exists unmerged on the bench and `to` is empty, the reducer dispatches `MOVE` from its bench slot to `to` (recursive reducer call). If the move is refused (team full) the unit stays on the bench and the move's log is kept (tested: to board (1,2); team full -> bench; to bench slot 4). [BOARD-010 · implemented+tested · shopdrop.test.ts]
3. When the bench is full and a buy completes a merge, the unit is added past the end of the bench, merged, and the bench is compacted: remaining units shift left and holes move to the end. [BOARD-011 · implemented · no test]

## Open Questions

- IMP-BOARD-02: should a bench-full buy that would complete a merge only count >= 2 one-star copies, or also other combinations?
- What happens to a drop `to` that is occupied (the unit stays on the bench)? Not documented in the notes.

## Prompt Notes

- Requirements: BOARD-009..011.
- Entities: `BUY.to`, bench slots, `compactBench`.
- Approach: Baseline spec: no change.
- Structure: `src/game/state.ts` (`BUY`, `compactBench`, `MOVE`).
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules.
- Safeguards: The recursive `MOVE` must keep going through the same validation as a manual move.
- Tests: Missing: bench compaction after a bench-full merge buy.
