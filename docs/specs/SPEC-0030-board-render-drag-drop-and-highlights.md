---
id: SPEC-0030
title: Board rendering, drag and drop and highlights
status: implemented
priority: P0
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0029]
blocks: [SPEC-0032]
tests: []
baseline:
  source: reverse-engineering
  requirements: [UI-003, UI-004, UI-005, UI-006, UI-007, UI-008, UI-009, UI-012]
  known_issues: [INC-008, INC-020]
---

# SPEC-0030: Board rendering, drag and drop and highlights

## Purpose

Describes how `Board.tsx`, `Panels.tsx`, `drag.ts`, `UnitCard.tsx` render the tilted hex board and let the player buy, move and sell units by drag and drop, with highlights and the hover dossier. Hit boxes and sprite sizing are SPEC-0031; replay overlay and VFX are SPEC-0032.

## User Outcome

The player places, moves, buys and sells units by dragging on a tilted board, with forgiving drops and clear highlights and details on hover.

## Scope

- Board geometry and scaling
- Drop target resolution
- Drag payload and drag image
- Shop/board/bench/sell drop actions
- Click-to-buy behaviour for shop slots
- Field and line highlights, keyboard parity
- UnitCard dossier
- Enemy mirroring and dead-unit fade

## Non-Goals

- Combat events and effects (SPEC-0032)
- Placement rules (board-placement spec)
- Sprite size maths (SPEC-0031)

## Flow

1. Board renders from planning state or from a combat frame.
2. Dragging starts a payload (`{shop: index}` or a `Loc`) and a canvas drag image.
3. On drop, `dropTarget` resolves the cell: unit under pointer wins, else nearest `[data-drop-cell]` within 2.25.
4. The component dispatches BUY, MOVE or SELL.

## Data

Layout constants: grid GRID_ROWS x 7; natural cell width 90, row step 69, height 86, sprite frame 88, tilt shares 0.22/0.08, drop margin 56, CSS tilt about 46 degrees (from a comment); scale clamped to [0.42, 1] via ResizeObserver; odd rows shifted half a cell; units sorted by row/col, z-index = row. Drag payload: `text/plain` JSON, `{shop: index}` or `Loc`; drag image fallback frame 82 px (INC-008).

| Drag from | Drop on | Action |
|---|---|---|
| shop | board tile | `BUY{index, to}` |
| shop | bench slot | `BUY{index, to: bench}` |
| owned unit | board/bench | `MOVE` |
| owned unit | shop panel | `SELL` |

## UI Notes

Enemy rows on top, player rows below; only player-half cells carry `data-drop-cell`. UnitCard (portaled hover dossier) shows Health, Attack, Armor, Attack speed (`x.xx/s`), Range, Cast energy (maxMana), role label, skill (name, pattern, power, description, "Damage before armor" unless aura), evolution preview buttons and `Sell {name} · {sellValue}g`. Enemy sprites mirrored; dead units fade to opacity 0.

## Acceptance Criteria

1. Board layout: GRID_ROWS x 7 cells, enemy rows on top and player rows below, odd rows shifted half a cell, CSS perspective tilt, scaled to its container by a ResizeObserver with scale clamped to [0.42, 1] (cell 90 wide, row step 69, height 86, frame 88, drop margin 56); units sorted by row/col with z-index = row. [UI-003 · implemented · none]
2. Drop resolution (R8): a pointer over a `[data-board-unit]` uses that unit's cell; otherwise the nearest `[data-drop-cell]` by normalised elliptical screen distance is accepted if <= 2.25; only player-half cells carry `data-drop-cell`. [UI-004 · implemented · none]
3. Drag payload is `text/plain` JSON, either `{shop: index}` or a `Loc` (parsed by `readShop`/`readLoc`); the drag image is a transparent canvas drawn from the unit's current GIF frame at board size (`[data-sprite-frame]`, fallback 82 px) with nearest-neighbour scaling; stale previews are removed on dragend/drop (INC-008). [UI-005 · implemented · none]
4. Drop actions: shop to board tile = `BUY{index, to}`; shop to bench slot = `BUY{index, to: bench}`; owned unit to board/bench = `MOVE`; owned unit to the shop panel = `SELL`; dragging from the shop never shows the sell overlay. [UI-006 · implemented · none]
5. Clicking a shop slot dispatches `BUY{index}` (to the bench) even when unaffordable; such slots are only `aria-disabled` and are not draggable (see ECON-027). [UI-007 · implemented · none]
6. Highlights (R8): hovering a field highlights own units of that field; hovering an own unit highlights its whole line (defId) on board, bench and shop; pointer and focus events both work. [UI-008 · implemented · none]
7. UnitCard (R7) is a shared portaled hover dossier for shop, bench and board units showing Health, Attack, Armor, Attack speed (`x.xx/s`), Range, Cast energy, role label and skill details; evolution buttons preview other stages locally; the sell button reads `Sell {name} · {sellValue}g`; starting a drag closes the card and blocks it from opening. [UI-009 · implemented · none]
8. Enemy sprites are mirrored horizontally (`-scale-x-100`); dead units fade out (opacity 0) instead of being unmounted. [UI-012 · implemented · none]

## Open Questions

- IMP-UI-01: is the 2.25 elliptical threshold the intended drop forgiveness?
- IMP-UI-02: sell is drag-to-shop plus the hover-card button; is that enough?
- INC-008: should the drag fallback frame (82) match the board frame (88)?
- INC-020: UnitCard computes merge cost `3 ** (n - star)` itself; should it come from rules?
- Should clicking an unaffordable shop slot do anything (ECON-027)?

## Prompt Notes

- Requirements: Tilt-tolerant drop resolution; UI dispatches only BUY/MOVE/SELL.
- Entities: `Loc`, drag payload, `data-drop-cell`, `data-board-unit`, `UnitCard`.
- Approach: DOM-geometry hit testing in `Board.dropTarget`; JSON payload in dataTransfer.
- Structure: `src/components/game/Board.tsx`, `Panels.tsx`, `drag.ts`, `UnitCard.tsx`, `Synergies.tsx`, `styles.css`.
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test. AGENTS.md R7, R8.
- Safeguards: Only player-half cells accept drops; the sell overlay never shows for shop drags.
- Tests: No tests: `dropTarget` with stubbed rects (H11), drag payload parsing, drop-to-action mapping, highlights, UnitCard contents.
