---
id: SPEC-0016
title: Signature moves, 17 delivery patterns and their numbers
status: implemented
priority: P0
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: []
blocks: [SPEC-0017, SPEC-0014]
tests:
  - src/test/skills.test.ts
baseline:
  source: reverse-engineering
  requirements: [SKL-001, SKL-002, SKL-003, SKL-004, SKL-005, SKL-006, SKL-007, SKL-008, SKL-009, SKL-016, SKL-017, SKL-018, SKL-019]
  known_issues: [INC-018]
---

# SPEC-0016: Signature moves, 17 delivery patterns and their numbers

## Purpose

Baseline of the data side of spells. Each roster line has 3 signature spells (one per star/form) in `src/game/spell-roster.ts` (`SPELL_LINES[id-1][star-1] = [name, element, delivery, overrides?]`); `src/game/moves.ts` turns an entry into a `Move` (combat numbers) plus a `SpellVisual`. Who is hit is SPEC-0017; how damage is applied is SPEC-0014.

## User Outcome

Every Digimon line has a recognisable named spell whose delivery is fixed per line and whose reach grows with star.

## Scope

- Spell lines, 17 patterns, multipliers, reach by star, splash, poison/dot, aura numbers, heal-on-hit, chain decay, visual parameters, elements.

## Non-Goals

- Recipient selection, pull geometry, descriptions (SPEC-0017).
- Applying damage in the fight (SPEC-0014).

## Flow

`moveOf(defId, star)` reads `SPELL_LINES[defId-1][star-1]`, merges per-pattern `DEFAULTS` with per-spell overrides and star scaling, and returns the `Move`.

## Data

| Pattern (17) | Family | Damage multiplier (x power) | Reach by star (1/2/3) | Splash to non-primary |
|---|---|---|---|---|
| projectile | single | 1.55 | — | — |
| dash | single | 1.7 | — | — |
| pierce, beam, fissure | line | 1.2 | lane `LANE` [0.35, 0.55, 0.9] or `WIDE_LANE` [0.55, 0.9, 1.25] if override width >= 70 | 1 |
| cone | cone | 1.2 | spread `CONE` [0.16, 0.28, 0.48] rad | 1 |
| geyser, slam, smite, rain | blast | 1.0 | radius 1/2/3 hexes (`HEX_RADIUS`) | 0.55 |
| cloud | blast | 0.4 | radius 1/2/3 | 1 |
| rift | blast | 0.7 | radius 1/2/3 | 1 |
| barrage, nova, wave | volley | 0.7 | targets 2/3/5 (`VOLLEY_TARGETS`) | 1 |
| chain | chain | 0.9, decay 0.8 per jump | jumps 2/3/5 (`CHAIN_TARGETS`) or 3/5/7 (`LONG_CHAIN_TARGETS`, override `jumps >= 5`) | — |
| aura | self | 0 (heal 0.5 x power, shield 0.6 x power) | — | — |

Status effects: poison `dot` = 0.14 x power/s for 1.8 s on "contact" patterns (projectile, chain, dash, pierce, beam) only when element = poison. `dot` = 0.15 for every cloud and rift move whatever the element (cloud duration = `visual.time`, default 3 s; rift 1.8 s).

Visual scales: `SIZE_SCALE` [0.32, 0.68, 1.22], `RADIUS_SCALE` [0.4, 0.72, 1.12], `COUNT_SCALE` [0.35, 0.8, 1.55]. Elements (10): fire, water, ice, lightning, wind, nature, poison, metal, evil, holy. Projectile shapes: orb, spear, dart, shuriken.

## UI Notes

Move names appear on the unit stats card (see SPEC-0017) and drive the replay spell visuals.

## Acceptance Criteria

1. `moveOf(defId, star = 1)` builds the move from `SPELL_LINES[defId-1][star-1]`; with no entry it falls back to "Digi Strike" (holy, projectile). Every roster line x star has a named lab spell (the fallback is never used). [SKL-001 · implemented+tested · skills.test.ts]
2. There are exactly 17 delivery patterns. A line uses the same pattern for all 3 forms; name and element can change by form. [SKL-002 · implemented+tested · skills.test.ts]
3. Damage multipliers per pattern follow the Data table; single-target patterns hit hardest. Relative order tested: id 9 > id 1 > id 27 and id 1 > id 3 at star 1. [SKL-003 · implemented+tested · skills.test.ts]
4. Reach grows with star: blast radius 1/2/3, volley targets 2/3/5, chain jumps 2/3/5 (or 3/5/7), and lane, spread, `visual.size`, `visual.power` are larger at 3-star than 1-star. Tested: id 27 radius 1/2/3; ids 3 and 13 -> [2,3,5]; id 59 -> [3,5,7]; lane(58, 1-star) > lane(6, 1-star) and lane(58, 3-star) > lane(58, 1-star). [SKL-004 · implemented+tested · skills.test.ts]
5. Splash is 0.55 for non-primary recipients of geyser, slam, smite and rain, and 1 for every other pattern (cloud and rift included). [SKL-005 · implemented+tested · skills.test.ts]
6. Poison dot: 0.14 x power per second for 1.8 s on projectile/chain/dash/pierce/beam only when the element is poison; cloud and rift always carry dot 0.15 whatever the element. The id 9 poison case is tested; cloud/rift dot for every element is verified in source only. [SKL-006 · implemented+tested · skills.test.ts]
7. Aura: heal = 0.5 x power and shield = 0.6 x power, applied to the caster only; a poison-element aura has no dot. Only the recipient = caster part is tested (id 51). [SKL-007 · implemented+tested · skills.test.ts]
8. `healOnHit = override.heal / 100` (not used for aura). Only spell-roster line 32 sets `heal: 15`. [SKL-008 · implemented]
9. Chain falloff `decay = 0.8` per jump; the description hard-codes "losing 20%". [SKL-009 · implemented]
10. Spell-lab `DEFAULTS.dmg`, `.splash` and `.heal` (e.g. aura heal 60, geyser splash 0.6) are defined but never used; `Move` hard-codes its own values (splash 0.55, aura heal 0.5). [SKL-016 · dead · INC-018]
11. `SpellVisual` parameters (size, speed, rate, charge, radius, time, ticks, jumps, width, spread, count, stagger, arc, spin, from, ease, pull, ...) = per-pattern `DEFAULTS` + per-spell overrides scaled by star with the three scale tables above; they are in pixels and do not affect damage. Size/power growth is tested. [SKL-017 · implemented+tested · skills.test.ts]
12. Named spell evolutions exist: id 1 = "Bubble Blow" / "Pepper Breath" / "Nova Blast" (projectile); id 7 starts as "Little Blaze" (cone); id 57 is a beam with different names at 1-star and 3-star. [SKL-018 · implemented+tested · skills.test.ts]
13. The element set has 10 values (fire, water, ice, lightning, wind, nature, poison, metal, evil, holy) and projectile shapes are orb, spear, dart, shuriken. [SKL-019 · implemented]

## Open Questions

- IMP-SKL-01: Is "one pattern per line, star scales reach" the intended permanent rule?
- IMP-SKL-02: Is the multiplier table (single-target 1.55/1.7 to offset AoE) confirmed?
- IMP-SKL-03: Is it intended that cloud and rift apply a DoT whatever the element?
- IMP-SKL-05: Is the external "spell lab" a tool that should come back into the repo?
- INC-018: Should the dead `DEFAULTS.dmg/.splash/.heal` be wired in or removed?

## Prompt Notes

- Requirements: SKL-001..009, 016..019.
- Entities: `SpellLine`, `Move`, `SpellVisual`, pattern, element.
- Approach: data table plus pure derivation; one `Move` object shared by combat, stats card and replay (AGENTS.md R3).
- Structure: `src/game/spell-roster.ts`, `src/game/moves.ts`.
- Operations: `moveOf(defId, star)`.
- Norms: pure module in `src/game`; no `Math.random`; signature profiles shared per AGENTS.md R3.
- Safeguards: keep the "Digi Strike" fallback; visual pixels must not affect damage.
- Tests: no tests for the full multiplier values, heal-on-hit (id 32), chain decay value, element/projectile-shape sets, or cloud/rift dot per element.
