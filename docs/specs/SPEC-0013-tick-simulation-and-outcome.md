---
id: SPEC-0013
title: Deterministic tick simulation, targeting, movement and fight outcome
status: implemented
priority: P0
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0018, SPEC-0020]
blocks: [SPEC-0014, SPEC-0015]
tests:
  - src/test/rules.test.ts
  - src/test/skills.test.ts
  - src/test/pathfinding.test.ts
baseline:
  source: reverse-engineering
  requirements: [CMB-001, CMB-002, CMB-003, CMB-004, CMB-005, CMB-009, CMB-010, CMB-011, CMB-012, CMB-014, CMB-015, CMB-022, CMB-023, CMB-027, CMB-028]
  known_issues: [INC-001, INC-002, INC-003]
---

# SPEC-0013: Deterministic tick simulation, targeting, movement and fight outcome

## Purpose

Baseline of the core of `simulate(home, away, seed)` in `src/game/combat.ts`: build both sides, run fixed-step ticks, pick targets, move units on the shared hex grid and decide the winner. Unit stats at spawn depend on the field synergies (SPEC-0018) and on role/pace profiles (SPEC-0020). Damage, casts and mana are in SPEC-0014; events and the fight entry point are in SPEC-0015.

## User Outcome

The player's fight always plays out the same way for the same boards and seed: units walk toward the nearest enemy, fight, and one side wins or the fight is a draw after 40 s.

## Scope

- Constants, tick loop order, side construction, targeting, BFS movement, end of fight, jungle regen, unknown-id error.

## Non-Goals

- Damage formula, mana, casting, poison, events (SPEC-0014, SPEC-0015).
- Stun and slow (dead code, see AC 11).
- Aggro, taunt, role-based targeting, per-role move speed.

## Flow

```
frames[0] = snapshot; events[0] = []
while tick < 400 and both sides have a living unit:
  tick++
  for u in units (sorted by uid with `<`, both sides mixed):
    if dead: skip
    poison tick; if dead: skip
    slow -= TICK (floored at 0)
    if stun > 0: stun -= TICK; skip turn          # never set: dead
    regen: hp = min(maxHp, hp + regen*TICK)
    enemies = living units on the other side; if none: BREAK the whole unit loop
    target = nearest enemy by hexDist (first in uid order on ties)
    if mana >= maxMana: CAST (ignores range), mana = 0, skip rest of turn
    elif dist <= range: cd -= TICK*(slow?0.7:1); if cd <= 0: cd += 1/as; ATTACK
    else: moveCd -= TICK; if moveCd <= 0: moveCd = 0.7; step = BFS; move
  frames.push(snapshot); events.push(tick events)
winner = only side 0 alive ? 0 : only side 1 alive ? 1 : null
```

## Data

| Constant | Value | Meaning |
|---|---|---|
| `GRID_ROWS` | 8 (`BOARD_ROWS*2`) | Shared grid height; width is `BOARD_COLS` 7 |
| `TICK` | 0.1 s | Simulation step |
| `MAX_TICKS` | 400 | 40 s timeout |
| `COMBAT_FRAME_MS` | 100 | Replay speed: 1 frame per 100 ms, so real time |
| `MOVE_STEP` | 0.7 s | Time between hex steps |
| Initial attack cooldown | 0.3 s | `cd` at spawn |
| Slow factor | x0.7 on cooldown countdown | Dead: nothing ever applies slow |

`CombatResult`: `frames`, `events`, `units` (`{uid, defId, star, side}`), `winner` (0 / 1 / null), `survivors` (`{uid, star}[]` of the winner; empty on a draw).

## UI Notes

None — rule-only here. The replay plays one frame per 100 ms (see SPEC-0015).

## Acceptance Criteria

1. `simulate(home, away, seed)` is deterministic: the same boards and seed give a deep-equal `CombatResult`. [CMB-001 · implemented+tested · skills.test.ts, rules.test.ts]
2. Tick is 0.1 s and the fight lasts at most 400 ticks (40 s). `frames[0]` is the initial snapshot, then one frame and one event list per tick (`frames.length == events.length`). The replay shows 1 frame per 100 ms. [CMB-002 · implemented]
3. All units of both sides are processed in one list sorted by `uid` with `a.uid < b.uid ? -1 : 1` (string order; never returns 0, so uids are assumed unique across sides). [CMB-003 · implemented · INC-003]
4. Inside a unit's turn the order is: poison, slow decay, stun skip, regen, choose target, then cast / attack / move. [CMB-004 · implemented]
5. Targeting picks the nearest living enemy by hex distance, re-chosen every tick; ties go to the first enemy in uid order. There is no aggro, taunt or role-based targeting. [CMB-005 · implemented]
6. If the target is out of range, a unit steps one hex every 0.7 s along `nextCombatStep`: a BFS over free adjacent hexes (cells of any living unit block, allies included) to the first cell within `range` of any enemy; neighbours are explored ordered by (min distance to any enemy, row, col); it returns the first step or `null` (stay); the path is recomputed every step. [CMB-009 · implemented+tested · pathfinding.test.ts]
7. AGENTS.md R4 holds: combat movement uses deterministic breadth-first search to reachable attack positions, so allies do not block sideways or backward detours (a trapped unit detours within frames 1-4). [CMB-027 · implemented+tested · pathfinding.test.ts]
8. `hexDist` uses odd-row offset coordinates converted to cube coordinates; `skills.ts` has its own copy of the same distance. [CMB-010 · implemented · INC-002]
9. The fight ends when one side has no living units or after 400 ticks. `winner` is 0 (home), 1 (away) or `null` (draw: both alive at the timeout). `survivors` lists `{uid, star}` of the winner's living units and is empty for a draw. The winner-0 path is asserted for one matchup; the draw/timeout path is untested. [CMB-011 · implemented+tested · rules.test.ts]
10. Starting state: `hp = maxHp` (rounded, after synergies); `mana = min(deep bonus, maxMana - 1)` (a unit never casts at tick 1 from synergy mana); `shield = 0`; `cd = 0.3`; `moveCd = 0`. [CMB-012 · implemented]
11. Stun and slow: the `Sim` fields and `FrameUnit.stunned` exist and are counted down, but no code ever sets them, so no unit is ever stunned or slowed. [CMB-014 · dead · INC-001]
12. Jungle regen: each tick `hp += regen x 0.1`, where `regen = final maxHp x jungle value`, capped at maxHp. [CMB-015 · implemented]
13. Unit stats at spawn are `baseStats(def, star)` modified by the side's active synergies (see SPEC-0018). [CMB-022 · implemented]
14. An unknown `defId` in a placed list makes `simulate` throw `Unknown Digimon <id>`. [CMB-023 · implemented]
15. If a unit finds no living enemies it `break`s out of the per-unit loop for that tick; the fight then ends on the next loop check. [CMB-028 · implemented]

## Open Questions

- IMP-CMB-01: Do roles (assassin, guard) need targeting rules beyond "nearest enemy"?
- IMP-CMB-03: Should movement speed differ per role instead of a flat 0.7 s per hex?
- IMP-CMB-05: Should the balance constants (initial cd 0.3, 40 s timeout, ...) move to a constants table?
- IMP-CMB-06: Should a timeout still be a draw, or use TFT-like overtime?
- IMP-CMB-07: Should stun/slow be implemented as move effects, or removed?
- INC-003: Is the uid comparison (code-unit order here, `localeCompare` in skills) intended to stay split?

## Prompt Notes

- Requirements: CMB-001..005, 009..012, 014, 015, 022, 023, 027, 028.
- Entities: `Sim` (per-unit runtime state), `FrameUnit`, `CombatResult`, placed lists.
- Approach: pure fixed-step loop; one seeded rng; BFS for movement.
- Structure: `src/game/combat.ts` (`simulate`, `buildSide`, `hexDist`, `toGrid`), `src/game/pathfinding.ts` (`nextCombatStep`).
- Operations: `simulate(home, away, seed)`.
- Norms: AGENTS.md determinism: pure modules in `src/game`, seeded `makeRng`, no `Math.random`; R4 BFS movement.
- Safeguards: unique uids across sides; keep unit-order sort stable.
- Tests: missing tests for the draw/timeout path, jungle regen, spawn state (CMB-012), unknown defId, and stats with synergies.
