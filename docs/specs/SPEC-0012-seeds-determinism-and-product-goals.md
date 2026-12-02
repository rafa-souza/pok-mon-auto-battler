---
id: SPEC-0012
title: Seeds, reducer purity and product goals
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - AGENTS.md
  - roadmap.md
  - .lovable/plan
  - .lovable/north-star/north-star.md
related_decisions: []
depends_on: [SPEC-0010]
blocks: []
tests: []
baseline:
  source: reverse-engineering
  requirements: [FLOW-013, FLOW-014, FLOW-016, FLOW-017]
  known_issues: [INC-023, INC-051]
---

# SPEC-0012: Seeds, reducer purity and product goals

## Purpose

Defines how randomness flows through the pure reducer (seed in, advanced seed out), where new-run seeds come from, and the product goals recorded for the game flow (north star, round timer) that are not implemented.

## User Outcome

Runs are reproducible from a seed, and the product aims for players finishing full matches they want to replay.

## Scope

Reducer purity and seed threading; UI seed source; north-star statement; round timer plan.

## Non-Goals

Combat determinism details (combat domain); telemetry or timer implementation.

## Flow

1. The UI generates a seed with `Date.now() >>> 0` for `NEW_GAME` and `START_MISSION` (including retries).
2. Each random action rebuilds `makeRng(state.seed)` and stores `rng.seed()` back into `state.seed`.
3. Planned: a host-run round timer; today planning is untimed.

## Data

`state.seed: number` (advanced internal rng state). `makeRng(seed)` from `src/game/rng.ts`.

## UI Notes

None for rules; the north-star metric (games played to the final placement per day) has no telemetry.

## Acceptance Criteria

1. The reducer is pure: every random action rebuilds `makeRng(state.seed)` and stores `rng.seed()` (the advanced state) back into `state.seed`. [FLOW-013 · implemented · no test]
2. Seeds for new runs come from the UI: `Date.now() >>> 0` for `NEW_GAME` and `START_MISSION` (including retries). There is no injectable seed seam for a harness (INC-023). [FLOW-014 · implemented · no test]
3. North star: "Digimon fans enjoy playing full auto-battler matches they want to replay"; metric = games played through to the final placement each day. No telemetry exists to measure it (INC-051). Stated in `.lovable/north-star/north-star.md` only. [FLOW-016 · doc-only · no test]
4. Round timer: the plan has a host-run round timer; today the planning phase is untimed (single-player) and no timer code exists. Not implemented; baseline records only the absence. [FLOW-017 · planned · no test]

## Open Questions

- How should a harness inject seeds (INC-023)?
- IMP-FLOW-01: should runs persist across reloads?
- IMP-FLOW-02: should online play auto-advance on a timer?
- Should telemetry be added for the north-star metric (INC-051)? (from notes only)

## Prompt Notes

- Requirements: FLOW-013, 014, 016, 017.
- Entities: `seed`, `makeRng`, `Date.now()`.
- Approach: Baseline spec: no change. FLOW-016 and FLOW-017 are not implemented and belong to the backlog.
- Structure: `src/game/state.ts`, `src/game/rng.ts`, `src/components/game/Game.tsx` (seed call sites), `.lovable/north-star/north-star.md`, `.lovable/plan`.
- Operations: None (baseline).
- Norms: AGENTS.md: game rules live in pure modules under src/game; randomness only through seeded `makeRng` (never Math.random); the reducer is pure and stores the advanced seed back into state; presentation never decides rules.
- Safeguards: No Math.random in rules; keep seed advance on every random action.
- Tests: Missing: reducer purity/seed advance test; UI seed injection seam; nothing exists for the timer or telemetry.
