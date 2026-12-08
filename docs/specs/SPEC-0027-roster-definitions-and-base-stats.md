---
id: SPEC-0027
title: Roster definitions and base stat formula
status: implemented
priority: P0
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: []
blocks: [SPEC-0028]
tests:
  - src/test/roles.test.ts
  - src/test/missions.test.ts
  - src/test/skills.test.ts
baseline:
  source: reverse-engineering
  requirements: [DATA-001, DATA-002, DATA-003, DATA-004, DATA-007, DATA-008, DATA-013, DATA-014]
  known_issues: [INC-029, INC-044]
---

# SPEC-0027: Roster definitions and base stat formula

## Purpose

Defines the static roster of 65 Digimon lines (3 forms each), their cost tiers and field types, and the formula that derives base stats from cost, star and role profile. Code: `src/game/data.ts`, `src/game/roles.ts`, `src/game/spell-roster.ts` (all indexed by line id - 1). Role profiles and field names belong to the synergies/roles spec; sprite and asset data is SPEC-0028.

## User Outcome

Every other system can look up a Digimon line by id, get its name per star, cost and fields, and get consistent base stats.

## Scope

- `ROSTER`, `DEF_BY_ID`, `PokemonDef` shape
- Cost distribution and field counts
- `formName` and star-to-form mapping
- `baseStats(def, star)` formula
- Positional coupling of `LINES`, `LINE_ROLE`, `SPELL_LINES`
- `TYPE_LABEL` display names
- Legacy Pokemon-era type names

## Non-Goals

- Role/pace profile values (synergies-roles spec)
- Skill/move definitions (skills spec)
- Sprites and audio (SPEC-0028)

## Flow

1. Module load builds `ROSTER` from `LINES` (ids 1..65 by position) and `DEF_BY_ID`.
2. Callers use `formName(def, star)` for names and `baseStats(def, star)` for stats (profile from `lineRole(id).profile`).
3. `roles.ts` and `spell-roster.ts` are read by the same `id - 1` index.

## Data

`PokemonDef = {id, name (first form), names[3], sprites[3], cost 1..5, types[]}`.

| Cost | Ids | Lines |
|---|---|---|
| 1 | 1-14 | 14 |
| 2 | 15-27 | 13 |
| 3 | 28-41 | 14 |
| 4 | 42-55 | 14 |
| 5 | 56-65 | 10 |

`baseStats(def, star)`; M = 1 / 1.8 / 3.24 (1.8^(star-1)):

| Stat | Formula | Scales with star? |
|---|---|---|
| maxHp | (450 + 160 x cost) x profile.hp x M | yes |
| atk | (40 + 12 x cost) x profile.atk x M | yes |
| power | (120 + 70 x cost) x profile.power x M | yes |
| def | profile.def (flat by role) | no |
| range | profile.range (hexes) | no |
| as | round2(0.72 x profile.as) | no |
| maxMana | round(profile.mana) | no |
| ability | `abilityOf(def)` | no |

## UI Notes

None directly; names and fields are displayed by SPEC-0029/UI-2 (`TYPE_LABEL` gives the 8 field display names, see SYN-001).

## Acceptance Criteria

1. `ROSTER` has 65 lines with 1-based positional ids 1..65; each is a `PokemonDef` `{id, name, names[3], sprites[3], cost 1..5, types[]}` and `DEF_BY_ID` maps id to def. [DATA-001 · implemented · none]
2. Cost distribution: cost 1 = ids 1-14 (14 lines), cost 2 = 15-27 (13), cost 3 = 28-41 (14), cost 4 = 42-55 (14), cost 5 = 56-65 (10). Verified from notes only. [DATA-002 · implemented (from notes only) · none]
3. `formName(def, star)` = `names[clamp(star,1,3) - 1]` and the sprite is `sprites[star - 1]`. [DATA-003 · implemented+tested · missions.test.ts, skills.test.ts]
4. Base stats follow the formula table (HP, attack, power scale with M = 1/1.8/3.24; def, range, as, maxMana do not). Tested: 3 star vs 1 star has equal range, maxMana and as, higher atk, and power more than 2x. [DATA-004 · implemented+tested · roles.test.ts]
5. `roles.LINE_ROLE` and `spell-roster.SPELL_LINES` are positional arrays indexed `id - 1` and must stay in the same order as `LINES`; nothing checks this directly (INC-029). [DATA-007 · implemented · none]
6. Each line has 1 or 2 field types; Nightmare appears on many lines, in line with its 3/6/9 thresholds. From notes only. [DATA-008 · implemented (from notes only) · none]
7. Type/model names still carry Pokemon-era names (`PokeType`, `PokemonDef`, "pokemon ids" comments); naming debt, no behaviour impact (INC-044). [DATA-013 · implemented (naming debt) · none]
8. `TYPE_LABEL` gives the display names of the 8 fields. [DATA-014 · implemented · none]

## Open Questions

- DATA-002/008 come from notes only: are the cost-tier boundaries and field assignments fixed content?
- INC-029: should a test or generator enforce the positional coupling of `LINES`, `LINE_ROLE`, `SPELL_LINES`?
- INC-044: should `PokeType`/`PokemonDef` be renamed?

## Prompt Notes

- Requirements: Stable ids, consistent stat formula, aligned positional tables.
- Entities: `PokemonDef`, `ROSTER`, `DEF_BY_ID`, `LINE_ROLE`, `SPELL_LINES`, `baseStats`, `formName`.
- Approach: Pure data and pure functions; no randomness.
- Structure: `src/game/data.ts`, `src/game/roles.ts`, `src/game/spell-roster.ts`.
- Operations: Read-only baseline; when adding a line, append to all three positional tables together.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test.
- Safeguards: Never reorder `LINES`; ids are referenced by missions, bots, sprites and saved clears' stage data.
- Tests: Missing: roster size/id continuity, cost distribution, positional coupling (H9), `TYPE_LABEL`, exact formula values.
