---
id: SPEC-0019
title: Fields panel (active synergies display and hover highlight)
status: implemented
priority: P2
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0018]
blocks: []
tests: []
baseline:
  source: reverse-engineering
  requirements: [SYN-009]
  known_issues: []
---

# SPEC-0019: Fields panel (active synergies display and hover highlight)

## Purpose

Baseline of `src/components/game/Synergies.tsx`, which shows the player which fields are present on the board and how close they are to the next tier. Rules are in SPEC-0018.

## User Outcome

The player sees which fields their board has, which tier is active, and can hover a field to see its tiers and highlight their own units of that field.

## Scope

- Fields panel list, ordering, tier names, hover/focus card, unit highlight, icons.

## Non-Goals

- Synergy rules and values (SPEC-0018).

## Flow

1. Panel lists each field with count > 0.
2. Hover/focus opens a card listing every tier and marks the active one.
3. Hover highlights the player's units of that field.

## Data

Icons: roar Flame, deep Waves, jungle Trees, wind Feather, nightmare Skull, metal Cog, virus ShieldCheck, nature Mountain. Tier names: Bronze, Silver, Gold.

## UI Notes

Sorted by tier descending, then count descending. The card shows "{count} distinct Digimon" per tier (AGENTS.md R6).

## Acceptance Criteria

1. The Fields panel lists fields with count > 0, sorted by tier descending then count descending; tier names are Bronze/Silver/Gold; a hover/focus card lists every tier with "{count} distinct Digimon" and marks the active one; hovering highlights own units of that field; icons are roar Flame, deep Waves, jungle Trees, wind Feather, nightmare Skull, metal Cog, virus ShieldCheck, nature Mountain. [SYN-009 · implemented · no test]

## Open Questions

- IMP-SYN-03: Are the field names and icons final?

## Prompt Notes

- Requirements: SYN-009.
- Entities: field, tier, count.
- Approach: derive display from `countTypes`/`activeTiers`.
- Structure: `src/components/game/Synergies.tsx`.
- Operations: hover/focus.
- Norms: AGENTS.md R6.
- Safeguards: keyboard focus must open the same card as hover.
- Tests: the whole panel is untested (ordering, active tier mark, highlight).
