---
id: SPEC-0009
title: Digivolution event queue and cutscene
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
depends_on: [SPEC-0008]
blocks: []
tests:
  - src/test/digivolution.test.ts
baseline:
  source: reverse-engineering
  requirements: [MERGE-006, MERGE-007, MERGE-008, MERGE-009, MERGE-010, MERGE-011, MERGE-015]
  known_issues: [INC-026, INC-020]
---

# SPEC-0009: Digivolution event queue and cutscene

## Purpose

Defines the digivolution event queued by each player merge and the full-screen cutscene that plays it. The game rules do not wait for the presentation: the queue only drives cutscenes. Code: `src/game/state.ts` (`DIGIVOLUTION_DONE`), `src/components/game/Digivolution.tsx`, `Game.tsx`.

## User Outcome

When three units merge, the player sees the old Digimon evolve into the new form in a short cutscene that they can skip.

## Scope

Event shape; FIFO queue; head-only acknowledgement; queue reset on new state; independence from presentation; cutscene content, timing and dismissal; double-fire safety; UnitCard evolution preview.

## Non-Goals

The merge rule itself (SPEC-0008); sound or music licensing decisions.

## Flow

1. Each merge appends an event to `state.digivolutions`, in merge order.
2. The UI shows only `digivolutions[0]` as a full-screen modal.
3. The modal dispatches `DIGIVOLUTION_DONE {id}` after 3200 ms, or on skip button, Esc or overlay click.
4. The reducer removes the head only if `id` equals the head's id; otherwise it returns the same state.

## Data

`Digivolution { id: string /* `${keptUid}-${toStar}` */, defId: number, fromStar: 1|2, toStar: 2|3 }`, stored in `GameState.digivolutions` (FIFO). Example: `{id:"u0-2", defId:1, fromStar:1, toStar:2}`.

## UI Notes

Full-screen modal: old sprite turns into the new one (160 px), name transition (`def.names[star-1]`), stars, a white flash, rays and text. Plays `brave-heart.mp3` at volume 0.6 (autoplay failure ignored). Skip button, Esc and overlay click all dismiss it. UnitCard shows an evolution preview: reaching star n from star s needs `3^(n-s)` copies; the owned form is labelled "Owned", lower forms "Previous form".

## Acceptance Criteria

1. Each merge appends `{id: "<keptUid>-<toStar>", defId, fromStar, toStar}` to `state.digivolutions`, in merge order (tested: `{id:"u0-2", defId:1, fromStar:1, toStar:2}`). [MERGE-006 · implemented+tested · digivolution.test.ts]
2. `DIGIVOLUTION_DONE {id}` removes the queue head only if `id` equals the head's id; any other id (including one later in the queue) returns the same state reference (tested: "u0-3" while head is "u0-2" -> no-op). [MERGE-007 · implemented+tested · digivolution.test.ts]
3. `NEW_GAME`, `START_MISSION`, `OPEN_MISSIONS` and `MAIN_MENU` reset the queue to `[]` because they rebuild state from `initialState`. Only `NEW_GAME` is tested. [MERGE-008 · implemented+tested · digivolution.test.ts]
4. Game rules do not wait for the presentation: the merged state is final as soon as `BUY` returns and the queue only drives the cutscenes (AGENTS.md R5). [MERGE-009 · implemented · no test]
5. The UI shows only `digivolutions[0]` as a full-screen modal with sprite transition (160 px), name transition, stars, white flash, rays and text; plays `brave-heart.mp3` at volume 0.6 (autoplay failure ignored); dispatches `DIGIVOLUTION_DONE` after 3200 ms, on the skip button, on Esc or on an overlay click. [MERGE-010 · implemented · no test]
6. `onComplete` can fire twice (timer + close); this is safe only because of the head-only, idempotent acknowledgement in MERGE-007 (INC-026). [MERGE-011 · implemented · no test]
7. UI: the UnitCard evolution preview says that reaching star n from star s needs `3^(n-s)` copies; the owned form is labelled "Owned" and lower forms "Previous form". The rule is copied into the UI (INC-020). [MERGE-015 · implemented · no test]

## Open Questions

- IMP-MERGE-02: music licensing and whether the player may mute the hard-coded theme song.
- IMP-MERGE-03: can event ids `<keptUid>-<toStar>` ever collide? (Impossible today.)
- Should bot merges ever show events (MERGE-012 says no)?

## Prompt Notes

- Requirements: MERGE-006..011, 015.
- Entities: `Digivolution` event, `digivolutions` queue, `DIGIVOLUTION_DONE`.
- Approach: Baseline spec: no change.
- Structure: `src/game/state.ts`, `src/components/game/Digivolution.tsx`, `src/components/game/Game.tsx`, `src/components/game/UnitCard.tsx`, `styles.css` (`.evo-*`).
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules. Presentation consumes events and never gates rules (R5).
- Safeguards: Acknowledgement must stay head-only and idempotent; do not block game rules on the cutscene.
- Tests: Missing: queue reset for `START_MISSION`/`OPEN_MISSIONS`/`MAIN_MENU`; cutscene timing/skip UI; evolution preview text.
