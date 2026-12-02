---
id: SPEC-0005
title: Board, bench, team limit and unit moves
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
depends_on: [SPEC-0002]
blocks: [SPEC-0006, SPEC-0007, SPEC-0008]
tests:
  - src/test/rules.test.ts
  - src/test/swaps.test.ts
  - src/test/missions.test.ts
baseline:
  source: reverse-engineering
  requirements: [BOARD-001, BOARD-002, BOARD-003, BOARD-004, BOARD-005, BOARD-006, BOARD-007, BOARD-008]
  known_issues: [INC-011, INC-015]
---

# SPEC-0005: Board, bench, team limit and unit moves

## Purpose

Defines the player's half of the board, the 9-slot bench, the team-size limit tied to player level, and the `MOVE` action that moves or swaps units between bench and board. Code: `src/game/state.ts` (`MOVE`, `putAt`) and `src/game/rules.ts` (sizes).

## User Outcome

The player arranges up to `level` units on a 4x7 half-board, keeps spares on a 9-slot bench, and can freely rearrange or swap units during planning.

## Scope

Board and bench sizes; the `Loc` type; team limit; swap semantics; phase restrictions on `MOVE`; validation gaps; same-location no-op; `row`/`col` handling on moves.

## Non-Goals

Drop-from-shop placement (SPEC-0006); grid mapping, UI drag rules and bot/mission placement (SPEC-0007); merges (SPEC-0008).

## Flow

1. `MOVE {from, to}` with `from`/`to` as `Loc`.
2. If `from == to`, return the same state.
3. Reject board-involving moves outside `planning`; reject a board target row outside 0..3.
4. Target occupied -> swap the two units (allowed at capacity). Target empty board tile from the bench with `board.length >= level` -> refused with the team-limit log. Otherwise move.
5. Units moved to the bench lose `row`/`col`; units placed on the board get them.

## Data

| Concept | Shape | Notes |
|---|---|---|
| Local half | `BOARD_ROWS` 4 x `BOARD_COLS` 7; row 0 = front row (closest to the enemy) | Same for the player, bots and mission enemies |
| Bench | `(UnitInst \| null)[]` of length `BENCH_SIZE` 9 | Fixed slots, holes allowed |
| Board | `Placed[] = {uid, defId, star, row, col}` | Unordered list; position is in the fields |
| `Loc` | `{zone:"bench", i}` or `{zone:"board", row, col}` | Used by `MOVE`, `SELL`, `BUY.to` and drag payloads |

Team limit: `board.length <= level`. Refusal log: `"Team limit is {level} — level up to add more"`.

## UI Notes

Team counter shows `board.length / level` (see SPEC-0007). Moves are made by drag and drop (presentation domain).

## Acceptance Criteria

1. Each side's half is 4 rows x 7 columns; row 0 is the front row (tested: mission enemies lie within rows 0-3, cols 0-6). [BOARD-001 · implemented+tested · missions.test.ts]
2. The bench has 9 fixed slots (`BENCH_SIZE`); empty slots are `null`. [BOARD-002 · implemented · no test]
3. Team limit: board units must not exceed the player's level. A `MOVE` from the bench to an empty board tile when `board.length >= level` is refused with `log = "Team limit is {level} — level up to add more"` (tested: level 3 keeps 3 of 4; rejected at capacity). [BOARD-003 · implemented+tested · rules.test.ts, swaps.test.ts]
4. A `MOVE` onto an occupied location swaps the two units (board-board, bench-board both directions, bench-bench). Swaps are allowed at full capacity because team size does not change. [BOARD-004 · implemented+tested · swaps.test.ts]
5. A `MOVE` whose source or target is the board is allowed only in `planning`; bench-bench moves are allowed in any phase (INC-015). [BOARD-005 · implemented · no test]
6. `MOVE` refuses a board target row outside 0..3 but does not check the board column range or the bench index range, so a crafted action could place a unit at col 99 or bench slot 20 (INC-011). [BOARD-006 · partial · no test]
7. A `MOVE` to the same location is a no-op and returns the same state reference. [BOARD-007 · implemented · no test]
8. A unit moved to the bench loses its `row`/`col` fields; a unit placed on the board gets them. [BOARD-008 · implemented+tested · swaps.test.ts]

## Open Questions

- IMP-BOARD-01: confirm that team size equals player level and that swaps bypass capacity.
- IMP-ECON-05: which actions should be legal per phase (needed for a harness action validator)?

## Prompt Notes

- Requirements: BOARD-001..008.
- Entities: Bench, board `Placed[]`, `Loc`, level-based team limit.
- Approach: Baseline spec: no change. Fix INC-011 (column/bench index validation) only through a separate spec.
- Structure: `src/game/state.ts` (`MOVE`, `putAt`, `initialState`), `src/game/rules.ts` (`BENCH_SIZE`, `BOARD_ROWS`, `BOARD_COLS`).
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules.
- Safeguards: Keep the reducer total: invalid moves return the state with a log, never throw.
- Tests: Missing: phase restriction for board moves; column and bench-index range validation; same-location no-op.
