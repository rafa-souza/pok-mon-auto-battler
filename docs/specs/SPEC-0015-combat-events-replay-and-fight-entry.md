---
id: SPEC-0015
title: Combat frames, events, held damage and fight entry
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0013, SPEC-0014]
blocks: []
tests:
  - src/test/impacts.test.ts
  - src/test/skills.test.ts
baseline:
  source: reverse-engineering
  requirements: [CMB-020, CMB-021, CMB-024, CMB-025, CMB-026]
  known_issues: [INC-010, INC-016, INC-030]
---

# SPEC-0015: Combat frames, events, held damage and fight entry

## Purpose

Baseline of the output contract of the simulation (frames, events, impacts), the `heldDamage` helper that lets the UI delay HP bars, and how the `FIGHT` action chooses the opponent and seed. Standard-mode opponent bots are described in SPEC-0021..3.

## User Outcome

The player watches a replay whose hits, spells and HP bars line up, and the result is fixed the moment the fight starts.

## Scope

- Event and frame shapes, impact keys, `heldDamage`, precomputed result, opponent/seed choice at `FIGHT`.

## Non-Goals

- Rendering (presentation domain).
- Ally-targeted events (`CombatEvent.ally` is never set).

## Flow

1. `FIGHT` dispatched in planning: opponent chosen, `simulate` runs fully.
2. UI replays `frames[i]`/`events[i]` at 100 ms per frame.
3. UI calls `heldDamage(combat, frame, landed)` to keep HP bars until each visual hit lands.

## Data

- `FrameUnit` = `{uid, row, col (grid), hp (rounded, >= 0), maxHp, mana (rounded), maxMana, shield (rounded), alive, stunned, poisoned}`.
- `CombatResult.units` = `{uid, defId, star, side}`.
- Attack event: `{kind:"attack", from, to, ability, impacts?}`; cast event: `{kind:"cast", from, to, ability: "heal"|"blast"|"strike", pattern, targets, impacts?}`.
- `impactKey(f, e, h) = "f:e:h"`.

## UI Notes

HP bars are held back by `heldDamage` until the matching visual hit lands (UI-013). Replay is 1 frame per 100 ms.

## Acceptance Criteria

1. An attack event is `{kind:"attack", from, to, ability (unit's role ability), impacts?}`. A cast event is `{kind:"cast", from, to (the caster itself for aura), ability: "heal" (aura) / "blast" (area list) / "strike", pattern, targets: recipient uids, impacts?}`. An impact is recorded only if hp or shield was lost. `CombatEvent.ally` is declared but never set. [CMB-020 · implemented+tested · impacts.test.ts, skills.test.ts · INC-030]
2. `heldDamage(combat, frame, landed)` adds up, per uid, every impact in frames `0..min(frame, last)` whose key `impactKey(f, e, h) = "f:e:h"` is not in `landed`. [CMB-021 · implemented+tested · impacts.test.ts]
3. `FrameUnit` has exactly the fields listed in Data (hp, mana, shield rounded; hp >= 0), and `CombatResult.units` carries `{uid, defId, star, side}` metadata. [CMB-024 · implemented]
4. Combat is computed in full when `FIGHT` is dispatched; the UI only replays it and nothing done during the replay can change the outcome. [CMB-025 · implemented]
5. Standard-mode `FIGHT` (planning only) picks a living bot uniformly with `rng.int(aliveCount)` (the same bot can be met many times in a row) and runs `simulate(player board, bot board, rng.seed())`. Mission mode runs `simulate(player board, missionBoard(...), rng.seed())` with no rng draw first. [CMB-026 · implemented · INC-016]

## Open Questions

- IMP-CMB-09: Should the player-loss damage (stage + survivor stars) and the bot-loss damage (stage + units fielded, min 2) be unified? (INC-010)
- IMP-BOT-06: Should opponent pairing avoid repeats (TFT-like) or follow online pairing rules?
- INC-016: Is it intended that mission `FIGHT` seeds combat with the stored seed without advancing it?
- INC-030: Are ally-targeted events planned?

## Prompt Notes

- Requirements: CMB-020, 021, 024, 025, 026.
- Entities: `CombatResult`, `FrameUnit`, `CombatEvent`, impacts.
- Approach: precompute, replay later; keys identify impacts for the UI.
- Structure: `src/game/combat.ts` (`heldDamage`, `impactKey`), `src/game/state.ts` (`FIGHT`), `src/components/game/Game.tsx`.
- Operations: `FIGHT`, replay, `heldDamage`.
- Norms: reducer is pure; seed from `rng.seed()`; no `Math.random`.
- Safeguards: replay must never mutate state.
- Tests: no tests for frame/event length parity, FrameUnit rounding, the opponent selection or the mission seed path.
