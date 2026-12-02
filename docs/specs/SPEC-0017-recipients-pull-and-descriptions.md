---
id: SPEC-0017
title: Spell recipients, pull geometry and skill descriptions
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0016]
blocks: [SPEC-0014]
tests:
  - src/test/skills.test.ts
baseline:
  source: reverse-engineering
  requirements: [SKL-010, SKL-011, SKL-012, SKL-013, SKL-014, SKL-015, SKL-020]
  known_issues: [INC-017, INC-030]
---

# SPEC-0017: Spell recipients, pull geometry and skill descriptions

## Purpose

Baseline of `src/game/skills.ts` (who a move hits, where rift pulls units) and of the text shown for a move on the stats card. Move numbers are SPEC-0016; the fight applies them in SPEC-0014.

## User Outcome

A spell hits the units its shape suggests, the replay shows exactly those units hit, and the stats card states the move's real numbers.

## Scope

- `skillTargets`, `pullHex`, recipients recorded in cast events, `skillDescription`, `PATTERN_LABEL`, shared-profile rule.

## Non-Goals

- Damage numbers, multipliers (SPEC-0016).
- Ally-targeted skills (not implemented).

## Flow

1. The simulation calls `skillTargets(move, caster, target, enemies, _allies)` once per cast.
2. Recipients are stored in `cast.targets`; the replay renders exactly them.
3. `skillDescription(move, power)` is used by UnitCard.

## Data

| Pattern | Recipient rule (`skillTargets`) |
|---|---|
| projectile, dash | `[target]` |
| pierce, beam, fissure | enemies with `across <= lane` on the caster-to-target axis, in front of the caster (`along > 0`), sorted by distance to the caster; target always included |
| cone | enemies with `atan2(across, along) <= spread + 0.05`; target included |
| geyser, slam, smite, rain, cloud, rift | enemies within radius of the target, sorted by distance to the target |
| barrage, nova, wave | the N enemies nearest to the caster (no range limit) |
| chain | target, then repeatedly the nearest enemy not yet hit, up to N |
| aura | `[caster]` |

## UI Notes

UnitCard shows `skillDescription` text with computed numbers (damage, splash, dot per second, heal/shield), `PATTERN_LABEL`, and "Damage before armor" (except for aura).

## Acceptance Criteria

1. Recipient selection follows the Data table. Ties in nearest-sorts are broken by `uid.localeCompare`. Tested cases: slam, pierce, cone, chain 2/3, aura, rift. [SKL-010 · implemented+tested · skills.test.ts]
2. The `_allies` argument is ignored: no skill targets allies and heals only affect the caster. [SKL-011 · dead · INC-030]
3. `pullHex(unit, dest, rows, cols, occupied)` returns a free neighbour strictly closer to `dest`, preferring the closest, ties by row then col, or `null` if none. Tested: (2,5) -> (2,4); another hex when (2,4) is occupied. [SKL-012 · implemented+tested · skills.test.ts]
4. Recipients are chosen once, in the simulation, and stored in `cast.targets`; the replay renders exactly those recipients. A cast with non-empty targets is tested; the renderer side is not. [SKL-013 · implemented+tested · skills.test.ts]
5. `skillDescription(move, power)` builds readable text with computed numbers (damage, splash, dot per second, heal/shield) and is shown in UnitCard with `PATTERN_LABEL` and "Damage before armor" (except aura). [SKL-014 · implemented]
6. `PATTERN_LABEL` says barrage = "All enemies" and wave = "Sweeps the board", while gameplay hits the nearest 2/3/5 enemies, so the label contradicts the rule. [SKL-015 · partial · INC-017]
7. AGENTS.md R3 holds: signature profiles (`moves.ts`) and recipient selection (`skills.ts`) are shared by combat and the stats cards, and replay events record recipients. [SKL-020 · implemented]

## Open Questions

- IMP-SKL-04: Are ally heals planned, or do support/Mender lines stay self-aura only?
- INC-017: Should the labels or the volley rule change?
- INC-003: `localeCompare` ties here vs code-unit order in combat; is the split intended?
- INC-002: Should the duplicated hex distance be unified?

## Prompt Notes

- Requirements: SKL-010..015, 020.
- Entities: `Move`, recipients, `pullHex` occupied set, `PATTERN_LABEL`.
- Approach: pure geometry on the hex grid; recipients recorded once so the replay cannot disagree.
- Structure: `src/game/skills.ts`, `src/game/moves.ts` (`skillDescription`, `PATTERN_LABEL`), `src/components/game/UnitCard.tsx`, `SpellLayer.tsx`.
- Operations: `skillTargets`, `pullHex`, `skillDescription`.
- Norms: AGENTS.md R3; pure modules; no `Math.random`.
- Safeguards: target is always included in line and cone recipients; `pullHex` never moves onto an occupied hex.
- Tests: no tests for volley and fissure recipients, `skillDescription` text, label correctness or the renderer using `cast.targets`.
