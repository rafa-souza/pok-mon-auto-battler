---
id: SPEC-0008
title: Three-of-a-kind merge into the next star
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
depends_on: [SPEC-0004, SPEC-0005]
blocks: [SPEC-0009]
tests:
  - src/test/rules.test.ts
  - src/test/digivolution.test.ts
  - src/test/bots.test.ts
baseline:
  source: reverse-engineering
  requirements: [MERGE-001, MERGE-002, MERGE-003, MERGE-004, MERGE-005, MERGE-012, MERGE-013, MERGE-014, MERGE-016]
  known_issues: [INC-004, INC-015]
---

# SPEC-0008: Three-of-a-kind merge into the next star

## Purpose

Defines the merge rule: three copies of the same unit at the same star combine into one unit of the next star. In this game a star is the Digimon's evolution form (1 star = first form, 3 stars = final form). Code: `src/game/state.ts` (`mergeUnits`) and `src/game/bots.ts` (`mergeList`, a separate bot copy).

## User Outcome

Buying a third copy of a unit automatically fuses three copies into a stronger evolved form, chaining up to 3 stars, wherever the copies are (bench or board).

## Scope

Merge eligibility; maximum star; surviving unit choice; merge chains; the only trigger (`BUY`); bot merges; pool accounting through merges; merge during combat phase; doc agreement.

## Non-Goals

Digivolution events, queue and cutscene (SPEC-0009); buying itself (SPEC-0004).

## Flow

1. `BUY` completes and calls `mergeUnits`.
2. Any 3 player units with the same `defId` and the same star < 3 (bench + board) merge into one unit at star + 1.
3. The surviving unit is the board unit if any (keeps `uid`, `row`, `col`); otherwise the first in `allUnits` order (bench by index, then board), kept in its bench slot. The other two are removed.
4. Repeat until no group of three is left (9 x 1 star -> 3 x 2 star -> 1 x 3 star).

## Data

Merge input: units with `star` in {1, 2, 3}; star 3 never merges. Pool copies per star: 1 / 3 / 9 (see SPEC-0004). Each merge step produces a digivolution event (SPEC-0009).

## UI Notes

None directly; the result is visible through the cutscene (SPEC-0009) and the UnitCard evolution preview (`3^(n - s)` copies needed).

## Acceptance Criteria

1. Any 3 player units with the same `defId` and the same star (< 3), counted across bench and board, merge into one unit at star + 1 (tested: 3x defId 4 -> one 2-star). [MERGE-001 · implemented+tested · rules.test.ts, digivolution.test.ts]
2. 3 stars is the maximum; 3-star units never take part in a merge (`u.star >= 3` is skipped). [MERGE-002 · implemented · no test]
3. If any of the three is on the board, that board unit is kept (keeps its `uid`, `row`, `col`); otherwise the first of the three in `allUnits` order (bench by index, then board) is kept in its bench slot; the other two are removed (tested: u0 kept; board unit stays at row 1, col 2 as 3-star). [MERGE-003 · implemented+tested · digivolution.test.ts]
4. Merging repeats until no group of three is left, so chains happen (9 x 1 star -> 3 x 2 star -> 1 x 3 star); each step is recorded separately (tested queue: [1->2, 1->2, 1->2, 2->3]). [MERGE-004 · implemented+tested · digivolution.test.ts]
5. `mergeUnits` is called only from `BUY`; `MOVE`, `SELL`, level-ups and round transitions never trigger a merge. Verified in source. [MERGE-005 · implemented · no test]
6. Bots merge with their own `mergeList` (3-of-a-kind loop) and produce no digivolution events (INC-004). [MERGE-012 · implemented · no test]
7. Pool accounting stays correct through merges because a merged unit counts `starCopies(star)` copies (1/3/9); covered by the conservation test. [MERGE-013 · implemented+tested · bots.test.ts]
8. Because `BUY` is allowed during `combat`, a merge can change bench or board while a replay runs; the already computed combat result is not affected (INC-015). [MERGE-014 · implemented · no test]
9. The Lovable plan statement "3 copies = 2-star, 3 two-stars = 3-star" matches the code (doc and code agree). [MERGE-016 · implemented · no test]

## Open Questions

- IMP-MERGE-01: should `MOVE` or level-ups also trigger merges (for example units that were ineligible when bought)?
- IMP-BOARD-02: should a bench-full buy allow other merge combinations than >= 2 one-star copies?
- Should bot and player merge logic be unified (INC-004)? (from notes only for the bot side)

## Prompt Notes

- Requirements: MERGE-001..005, 012..014, 016.
- Entities: `UnitInst`, `Placed`, `defId`, `star`, `mergeUnits`, `mergeList`, `starCopies`.
- Approach: Baseline spec: no change.
- Structure: `src/game/state.ts` (`mergeUnits`, `BUY`), `src/game/bots.ts` (`mergeList`), `src/game/rules.ts` (`starCopies`).
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules.
- Safeguards: Merges must preserve the pool conservation invariant (ECON-016) and never exceed 3 stars.
- Tests: Missing: 3-star never merges; merge trigger only on BUY; bot `mergeList`; merge during combat phase.
