---
id: SPEC-0020
title: Combat roles and pace profiles per evolution line
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: []
blocks: [SPEC-0013]
tests:
  - src/test/roles.test.ts
baseline:
  source: reverse-engineering
  requirements: [ROLE-001, ROLE-002, ROLE-003, ROLE-004, ROLE-005, ROLE-006, ROLE-007]
  known_issues: []
---

# SPEC-0020: Combat roles and pace profiles per evolution line

## Purpose

Baseline of `src/game/roles.ts`: each evolution line has one role (sets range and stat profile) and one pace (tunes tempo). Used by `baseStats` and combat (SPEC-0013).

## User Outcome

Digimon feel different in battle: tanks stand in front, shooters and casters stay back, and units cast at different speeds.

## Scope

- 8 roles, 3 paces, per-line assignment, basic-attack ability label, roster diversity, role visibility.

## Non-Goals

- Field synergies (SPEC-0018).
- Mechanical role effects beyond stats (taunt, aggro).

## Flow

`LINE_ROLE[id-1]` gives (role, pace); `ROLE_PROFILE[role]` and `PACE[pace]` multiply base stats; `maxMana = round(profile mana)`.

## Data

| Role | Label | Range | HP x | ATK x | AS x | DEF | Max mana | Power x |
|---|---|---|---|---|---|---|---|---|
| guard | Guard | 1 | 1.45 | 0.75 | 0.58 | 52 | 100 | 0.90 |
| brawler | Fighter | 1 | 1.08 | 1.20 | 0.88 | 26 | 72 | 1.00 |
| assassin | Striker | 1 | 0.78 | 1.25 | 1.15 | 8 | 50 | 0.92 |
| skirmisher | Skirmisher | 2 | 0.95 | 1.05 | 0.92 | 18 | 88 | 1.05 |
| ranger | Shooter | 3 | 0.78 | 1.00 | 1.00 | 12 | 70 | 1.00 |
| caster | Caster | 3 | 0.70 | 0.62 | 0.64 | 8 | 108 | 1.45 |
| channeler | Channeler | 4 | 0.68 | 0.70 | 0.78 | 6 | 46 | 1.05 |
| support | Mender | 2 | 0.90 | 0.55 | 0.66 | 16 | 96 | 1.30 |

| Pace | atk x | as x | mana x |
|---|---|---|---|
| quick | 0.92 | 1.12 | 0.78 |
| steady | 1 | 1 | 1 |
| heavy | 1.12 | 0.90 | 1.20 |

Pace does not change hp, def, range or power.

## UI Notes

Roles appear in the UnitCard dossier (`ROLE_LABEL`); the shop does not show roles.

## Acceptance Criteria

1. There are 8 roles with the profile table above; range is in hexes and `maxMana = round(profile mana)`. [ROLE-001 · implemented]
2. The pace table is quick (0.92 / 1.12 / 0.78), steady (1 / 1 / 1), heavy (1.12 / 0.90 / 1.20) for atk / attack speed / mana. [ROLE-002 · implemented]
3. One role and one pace per evolution line (`LINE_ROLE[id-1]`), the same for all 3 forms; unknown ids fall back to brawler/steady. [ROLE-003 · implemented]
4. The role sets the basic-attack "ability" label: support -> heal, guard -> shield, else strike (range <= 1) or blast. It only changes visuals; heal/shield abilities do nothing on basic attacks. [ROLE-004 · implemented]
5. Roster diversity: more than 8 distinct maxMana values, more than 8 distinct attack-speed values, and the slowest time-to-first-cast (`maxMana / (10 x as)`) is more than 2x the fastest. [ROLE-005 · implemented+tested · roles.test.ts]
6. Skirmisher is used only for line 65; support ("Mender") only for lines 21 and 51, which also use the aura delivery. From notes only. [ROLE-006 · implemented]
7. The shop does not show roles (roadmap: "remove shop roles"); roles appear in the UnitCard dossier. From notes: Panels does not import `roles`. [ROLE-007 · implemented]

## Open Questions

- IMP-ROLE-01: Should roles have mechanical effects beyond stats?
- IMP-ROLE-02: Why were shop roles removed, and should roles come back as a synergy?
- ROLE-006 and ROLE-007 come from notes only: are they still true?

## Prompt Notes

- Requirements: ROLE-001..007.
- Entities: role, pace, `LINE_ROLE`, `ROLE_PROFILE`, `PACE`.
- Approach: data tables, pure lookup, hand-assigned by lore.
- Structure: `src/game/roles.ts`, `src/game/data.ts` (`abilityOf`), `src/components/game/UnitCard.tsx`.
- Operations: `lineRole`, `abilityOf`.
- Norms: pure module in `src/game`.
- Safeguards: unknown id falls back to brawler/steady.
- Tests: no tests for exact profile numbers, the fallback, `abilityOf`, role usage by line or shop role hiding.
