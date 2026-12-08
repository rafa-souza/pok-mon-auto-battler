---
id: SPEC-0007
title: Combat grid mapping, board UI rules and enemy placement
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
depends_on: [SPEC-0005]
blocks: []
tests:
  - src/test/missions.test.ts
baseline:
  source: reverse-engineering
  requirements: [BOARD-012, BOARD-013, BOARD-014, BOARD-015, BOARD-016, BOARD-017]
  known_issues: [INC-005, INC-012]
---

# SPEC-0007: Combat grid mapping, board UI rules and enemy placement

## Purpose

Defines how each side's local 4x7 half maps onto the shared 8x7 combat grid, the UI rules for dropping and fighting, and how bots and mission enemies are placed by role. Code: `src/game/combat.ts` (`toGrid`), `src/components/game/Board.tsx`, `Game.tsx`, `bots.ts`, `missions.ts`.

## User Outcome

The two teams face each other across a mirrored shared grid, the player can only drop units on their own half during planning, and enemy teams line up by role (ranged at the back).

## Scope

`toGrid`; in-combat coordinates; drop and drag UI rules; Fight button and team counter; role-based placement of bots and mission enemies.

## Non-Goals

Combat simulation itself (combat domain); the exact overflow rules of bot and mission placement (bots and missions domains).

## Flow

1. Planning units use local coordinates (row 0 = front).
2. At `FIGHT`, `toGrid` maps both sides onto the shared grid; all in-combat positions use grid coordinates.
3. In the UI, drops are accepted only in `planning` on grid rows >= 4; the Fight button is disabled with an empty board.

## Data

Combat grid `GRID_ROWS` 8 x 7: rows 0-3 are the away (enemy) half, rows 4-7 the home (player) half.

| Side | Local (r, c) | Grid (row, col) |
|---|---|---|
| Home (side 0) | (r, c) | (4 + r, c) |
| Away (side 1) | (r, c) | (3 - r, 6 - c) |

Both front rows (local row 0) end up adjacent at grid rows 3 and 4.

Bot/mission enemy placement by role: range >= 3 -> row 3 (back); range 2 -> row 2; otherwise row 0 (front). Row 1 is used only for overflow, and the overflow rules differ between bots and missions.

## UI Notes

Board render (`Board.tsx`); team counter `board.length / level`; Fight button disabled on an empty board; enemy rows are never drop targets; units are draggable only in planning and only while alive.

## Acceptance Criteria

1. `toGrid` maps home (side 0) local (r, c) to grid (4 + r, c) and away (side 1) local (r, c) to grid (3 - r, 6 - c), mirrored on both axes, so both front rows meet at grid rows 3 and 4. Verified in source; exercised indirectly by all combat tests. [BOARD-012 · implemented · no test]
2. `FrameUnit.row/col` and every in-combat position use grid coordinates, not local ones. [BOARD-013 · implemented · no test]
3. UI: drops are accepted only in `planning` and only on the player half (grid rows >= 4); enemy rows are never drop targets; units can be dragged only in planning and only while alive. [BOARD-014 · implemented · no test]
4. UI: the Fight button is disabled while the board is empty, but the reducer accepts `FIGHT` with an empty board (INC-012). [BOARD-015 · partial · no test]
5. UI: the team counter shows `board.length / level`. [BOARD-016 · implemented · no test]
6. Bot and mission enemy placement by role: range >= 3 -> row 3, range 2 -> row 2, otherwise row 0; row 1 only for overflow. Overflow rules differ between bots (`bots.ts` `place`) and missions (`missions.ts` `arrange`) (INC-005). [BOARD-017 · implemented · no test]

## Open Questions

- Should the reducer reject `FIGHT` with an empty board instead of relying on the disabled button (INC-012)?
- Should bot and mission placement share one implementation (INC-005)?

## Prompt Notes

- Requirements: BOARD-012..017.
- Entities: `toGrid`, `FrameUnit`, grid rows/cols, role-based placement.
- Approach: Baseline spec: no change.
- Structure: `src/game/combat.ts`, `src/components/game/Board.tsx`, `src/components/game/Game.tsx`, `src/game/bots.ts` (`place`, `spreadCols`), `src/game/missions.ts` (`arrange`, `spreadCols`).
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules.
- Safeguards: Do not let UI-only guards stand in for reducer validation.
- Tests: Missing: direct `toGrid` test for both sides; drop restriction UI test; empty-board FIGHT; bot and mission placement by role.
