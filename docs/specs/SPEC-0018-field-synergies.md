---
id: SPEC-0018
title: Field synergies (8 fields, thresholds and combat bonuses)
status: implemented
priority: P0
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: []
blocks: [SPEC-0019, SPEC-0013]
tests:
  - src/test/rules.test.ts
  - src/test/roles.test.ts
baseline:
  source: reverse-engineering
  requirements: [SYN-001, SYN-002, SYN-003, SYN-004, SYN-005, SYN-006, SYN-007, SYN-008, SYN-010, SYN-011]
  known_issues: [INC-031, INC-044, INC-047]
---

# SPEC-0018: Field synergies (8 fields, thresholds and combat bonuses)

## Purpose

Baseline of the type-synergy rule set. "Fields" is the player-facing name; in code they are still `PokeType` (INC-044). Code: `src/game/rules.ts` (`SYNERGIES`, `SYNERGY_VALUES`, `countTypes`, `activeTiers`), `src/game/combat.ts` (`buildSide` applies bonuses), `src/game/data.ts` (`TYPE_LABEL`).

## User Outcome

Fielding several different Digimon of the same field gives that field's units a Bronze/Silver/Gold combat bonus.

## Scope

- Field list, counting rule, thresholds, tier values, which units benefit, application per side, tier text, field coverage of ranges.

## Non-Goals

- The Fields panel UI (SPEC-0019).
- Roles and pace (SPEC-0020).

## Flow

At fight start, each side counts distinct defIds per field on its placed units, finds the highest tier, and applies bonuses in order: roar, deep, wind, nightmare, metal, virus, nature (multiplies maxHp after virus, plus atk and power), then jungle regen from the final maxHp.

## Data

| Id | Label | Thresholds (distinct units) | Tier values (Bronze/Silver/Gold) | Effect (only on units of that field) |
|---|---|---|---|---|
| roar | Dragon's Roar | 2/4/6 | 0.15 / 0.35 / 0.60 | atk x (1 + v) |
| deep | Deep Savers | 2/4/6 | 20 / 40 / 70 | starting mana = v (capped at maxMana - 1) |
| jungle | Jungle Troopers | 2/4/6 | 0.02 / 0.04 / 0.07 | regen = v x maxHp per second |
| wind | Wind Guardians | 2/4/6 | 0.15 / 0.35 / 0.60 | attack speed x (1 + v) |
| nightmare | Nightmare Soldiers | 3/6/9 | 0.25 / 0.60 / 1.10 | power x (1 + v) |
| metal | Metal Empire | 2/4/6 | 20 / 45 / 80 | def + v (flat) |
| virus | Virus Busters | 2/4/6 | 0.20 / 0.40 / 0.70 | maxHp x (1 + v) |
| nature | Nature Spirits | 2/4/6 | 0.08 / 0.18 / 0.30 | maxHp, atk, power x (1 + v) (not def or attack speed) |

## UI Notes

None here; display is SPEC-0019. Tier text strings are generated from the same values.

## Acceptance Criteria

1. There are 8 fields with the ids and labels in the Data table. [SYN-001 · implemented]
2. Field counts use distinct defIds on the board; duplicate copies of a line count once; bench units do not count (tested: [7,7] counts roar as -1). [SYN-002 · implemented+tested · rules.test.ts]
3. Thresholds are 2/4/6 for every field except nightmare (3/6/9). `activeTiers` returns the highest tier index reached (0..2) or -1. Tested: [5,7] -> roar 0; [28,29] -> nightmare -1; [28,29,39] -> 0; six roar -> 2. [SYN-003 · implemented+tested · rules.test.ts]
4. Tier values and effects follow the Data table. No test checks combat stats with synergies. [SYN-004 · implemented]
5. A bonus applies only to units whose `def.types` include that field. [SYN-005 · implemented]
6. Nature multiplies maxHp (after virus), atk and power only. The code comment says "all stats"; the player-facing text says "HP, attack and move power", which matches the code. [SYN-006 · implemented · INC-031]
7. Synergies are computed separately for each side at fight start from that side's placed units; this applies to bots and mission enemies too. [SYN-007 · implemented]
8. Tier text templates (for example "Nightmare Soldiers' special moves hit +25% harder") are generated from the same values, so text and rule cannot drift apart. [SYN-008 · implemented]
9. Every field has at least one melee line (range 1), one line with range >= 3, and one caster/channeler/support line; no field has a single shared range. [SYN-010 · implemented+tested · roles.test.ts]
10. The Lovable plan says "type synergies with bonuses at 2/4/6 units"; this matches the code except nightmare (3/6/9). [SYN-011 · partial · INC-047]

## Open Questions

- IMP-SYN-01: Is "distinct lines on the board only (bench excluded)" the intended TFT-like rule?
- IMP-SYN-02: Is nightmare 3/6/9 confirmed given its +25/60/110% power bonus?
- IMP-SYN-03: Where does the list of 8 fields come from (origin undocumented)?
- INC-044: Should the Pokemon-era identifiers (`PokeType`) be renamed?

## Prompt Notes

- Requirements: SYN-001..008, 010, 011.
- Entities: field id (`PokeType`), tier index, `SYNERGY_VALUES`.
- Approach: count distinct defIds, pick highest tier, apply per-field multipliers/offsets in a fixed order.
- Structure: `src/game/rules.ts`, `src/game/combat.ts` (`buildSide`), `src/game/data.ts`.
- Operations: `countTypes`, `activeTiers`.
- Norms: pure rule module in `src/game`; text generated from the values.
- Safeguards: deep mana capped at maxMana - 1; keep application order.
- Tests: no test applies synergy values to combat stats, nor checks each field's effect, nor the generated text.
