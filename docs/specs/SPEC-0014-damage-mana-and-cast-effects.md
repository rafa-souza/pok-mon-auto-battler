---
id: SPEC-0014
title: Damage pipeline, mana, casting and cast effects
status: implemented
priority: P0
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0013, SPEC-0016, SPEC-0017]
blocks: [SPEC-0015]
tests:
  - src/test/skills.test.ts
baseline:
  source: reverse-engineering
  requirements: [CMB-006, CMB-007, CMB-008, CMB-013, CMB-016, CMB-017, CMB-018, CMB-019]
  known_issues: [INC-006]
---

# SPEC-0014: Damage pipeline, mana, casting and cast effects

## Purpose

Baseline of what happens during a unit's turn once it can act: basic attacks, mana gain, the single `damage()` pipeline (armor, shield, mana), spell casts, poison, aura, heal-on-hit and rift pull. Who is hit by a cast comes from SPEC-0017; the numbers of a move come from SPEC-0016.

## User Outcome

Units hit for varied but bounded damage, armor and shields matter, and units cast their signature move when their mana bar is full.

## Scope

- Basic attack, mana, damage pipeline, cast trigger, cast damage with falloff and splash, poison, aura, heal-on-hit, rift pull.

## Non-Goals

- Target selection and move numbers (SPEC-0016, SPEC-0017).
- Event shapes and replay (SPEC-0015).
- Stun/slow (dead, SPEC-0013).

## Flow

1. Mana full: the unit casts against its current target (range ignored), mana resets to 0, turn ends.
2. Otherwise, in range: cooldown counts down; at `cd <= 0` it attacks and gains mana.
3. Every hit goes through `damage()`.

## Data

| Constant | Value | Meaning |
|---|---|---|
| Attack damage variance | x U[0.9, 1.1) | The only rng use inside the fight |
| Mana per basic attack | +10 | Attacker, capped at maxMana |
| Mana from damage taken | `min(8, 0.04 x dmg)` | Defender; dmg measured after armor and shield |
| Armor | `dmg x 100 / (100 + def)` | Applies to every damage source, poison included |
| Chain falloff | 0.8^index | Index in recipient order |
| Splash | 0.55 | geyser, slam, smite, rain, non-primary recipients |
| Aura | heal power x 0.5, shield power x 0.6 | Caster only; shields never decay |
| Poison | `poisonDps = max(current, power x dot)`, `poison = max(current, move.duration)` | per living recipient |

## UI Notes

HP/mana/shield bars follow the frame snapshots (see SPEC-0015). Nothing else.

## Acceptance Criteria

1. When `mana >= maxMana` the unit casts regardless of range against its current target, resets mana to 0 and does nothing else that tick. [CMB-006 · implemented · IMP-CMB-02]
2. A basic attack happens only while the target is within `range`; the cooldown counts down only while in range. When `cd <= 0`: `cd += 1/as`, damage = `atk x (0.9 + rng.next() x 0.2)`, and the attacker gains +10 mana (capped at maxMana). [CMB-007 · implemented]
3. `damage()` has no effect if the target is dead or amount <= 0. Otherwise `dmg = amount x 100 / (100 + def)`, the shield absorbs first, hp loses the rest, the target gains `min(8, rest x 0.04)` mana, and `hp <= 0` means dead. It returns an impact `{uid, hp lost (rounded), shield lost (rounded)}`. [CMB-008 · implemented]
4. Poison: a cast with `move.dot > 0` sets `poison = max(current, move.duration)` and `poisonDps = max(current, power x dot)` on each living recipient; each tick it deals `poisonDps x min(0.1, remaining)` through `damage()` (armor applies, shield absorbs, victim gains mana). One frame after the cast the unit is `poisoned` and has lower hp. [CMB-013 · implemented+tested · skills.test.ts]
5. Cast damage to each recipient is `power x move.multiplier x falloff x splash`, with `falloff = 0.8^index` for chain else 1, and `splash = move.splash` for recipients other than the primary target when the pattern is in the combat "area" list and `move.splash < 1` (in practice 0.55 for geyser, slam, smite and rain). Tested only indirectly via events/targets. [CMB-016 · implemented · INC-006]
6. Aura cast: the caster heals `power x 0.5` (capped at maxHp) and gains `power x 0.6` shield; it deals no damage; shields never decay. Only aura target selection is tested. [CMB-017 · implemented · skills.test.ts]
7. Heal-on-hit: for every recipient processed, the caster heals `power x healOnHit`, capped at maxHp; only line id 32 has it (`heal: 15`, so 15%). [CMB-018 · implemented]
8. Rift: after damage, every other living recipient (in uid order) is pulled one hex toward the primary target using `pullHex` (free neighbour strictly closer; closest first, ties by row then col). [CMB-019 · implemented+tested · skills.test.ts]

## Open Questions

- IMP-CMB-02: Is casting regardless of range intended (spells reach anywhere) or a bug?
- IMP-CMB-04: Should DoT bypass armor/shield, and should DoT give mana?
- IMP-CMB-05: Should the hard-coded numbers (+10 mana, 8 cap, 0.04, +-10%) move to a constants table?
- IMP-CMB-08: Should shields be capped or decay instead of stacking across aura casts?
- INC-006: Which of the two "area" lists (combat vs moves) is canonical?

## Prompt Notes

- Requirements: CMB-006..008, 013, 016..019.
- Entities: `Sim`, `Move` (from `moves.ts`), impacts.
- Approach: single `damage()` function for all sources; casts use `skillTargets` and `Move` numbers.
- Structure: `src/game/combat.ts`, `src/game/moves.ts`, `src/game/skills.ts` (`pullHex`), `src/game/spell-roster.ts`.
- Operations: attack, cast, poison tick, pull.
- Norms: determinism: only `makeRng` inside simulate; no `Math.random`.
- Safeguards: no effect for zero/negative damage; hp capped at maxHp.
- Tests: no direct tests for the damage formula, mana gain, basic attack variance, cast falloff/splash numbers, aura heal/shield amounts or heal-on-hit.
