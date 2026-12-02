---
id: SPEC-0031
title: Sprite sizing and hit boxes
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0028]
blocks: []
tests:
  - src/test/sprites.test.ts
baseline:
  source: reverse-engineering
  requirements: [UI-010, UI-011]
  known_issues: [INC-008]
---

# SPEC-0031: Sprite sizing and hit boxes

## Purpose

Defines how sprite GIFs of very different canvas sizes are normalised to a fixed square frame and how the visible creature's hit box is derived. Code: `src/components/game/sprite-sizing.ts` with `sprite-metrics.json` (AGENTS.md R9).

## User Outcome

Digimon look proportionate to their evolution stage and stand on the tile, regardless of source canvas padding.

## Scope

- `relativeSize` resolution
- Image size inside the frame and alignment
- `spriteHitBox` for flipped and unflipped sprites

## Non-Goals

- Generating the metrics
- Drag preview rendering
- Scaling by star

## Flow

1. For a sprite path, `relativeSize` = `FORM_SIZE[path]` ?? `STAGE_SIZE[folder]` ?? 0.75.
2. Image size = `frame x relativeSize / max(visibleW, visibleH)` from the alpha-bounds metrics.
3. The image is centred horizontally on the visible bounds and bottom-aligned.
4. `spriteHitBox(id, star, frame, flip)` returns the visible box in frame coordinates, mirrored for enemies.

## Data

`STAGE_SIZE` by folder: in-training 0.35, rookie 0.5, champion 0.75, ultimate 0.94, mega 1; default 0.75. `FORM_SIZE[path]`: about 100 hand-tuned overrides (for example Whamon 1.3, SkullGreymon 1.4, VenomMyotismon 1.36). Without metrics the sprite fills the frame.

## UI Notes

Sprites inside a fixed square frame with feet on the frame bottom; bigger stage means bigger sprite; never scaled by stars alone.

## Acceptance Criteria

1. Image size inside a fixed square frame = `frame x relativeSize(path) / max(visibleW, visibleH)` from alpha-bounds metrics, centred horizontally on the visible bounds and bottom-aligned; `relativeSize` = `FORM_SIZE[path]` ?? `STAGE_SIZE[folder]` ?? 0.75; it never depends on stars alone; without metrics the sprite fills the frame. [UI-010 · implemented+tested · sprites.test.ts]
2. `spriteHitBox(id, star, frame, flip)` returns the visible creature box in frame coordinates, mirrored for flipped (enemy) sprites; for (1,1) at frame 82 the box is < 60% of the frame, bottom-anchored and inside the frame. [UI-011 · implemented+tested · sprites.test.ts]

## Open Questions

- IMP-UI-03: should the metrics generator script be added to the repo?
- IMP-UI-04: should sizes keep being hand-tuned per form, or derive from a rule?
- INC-008: the test uses frame 82 while the board uses 88; which is canonical?

## Prompt Notes

- Requirements: Stage-proportional sizing, feet-aligned, metrics-driven.
- Entities: `FORM_SIZE`, `STAGE_SIZE`, sprite metrics entry, hit box.
- Approach: Pure functions over static metrics.
- Structure: `src/components/game/sprite-sizing.ts`, `sprite-metrics.json`, `bits.tsx` (`Sprite`).
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test. AGENTS.md R9.
- Safeguards: Never scale by star alone.
- Tests: Missing: fallback without metrics, flipped box maths, `FORM_SIZE` override precedence.
