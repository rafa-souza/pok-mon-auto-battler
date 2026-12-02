---
id: SPEC-0023
title: Bot background fights, damage, elimination and balance envelope
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0021, SPEC-0022, SPEC-0013]
blocks: []
tests:
  - src/test/bots.test.ts
  - src/test/missions.test.ts
baseline:
  source: reverse-engineering
  requirements: [BOT-014, BOT-015, BOT-016, BOT-017, BOT-018]
  known_issues: [INC-010, INC-032]
---

# SPEC-0023: Bot background fights, damage, elimination and balance envelope

## Purpose

Baseline of what happens to bots at `COMBAT_DONE` in `src/game/state.ts`: bot-vs-bot fights, HP loss for bots and the player's opponent, elimination, and the tested balance envelopes of bot strength. Bot construction is SPEC-0021/2; the fight simulation is SPEC-0013.

## User Outcome

The lobby feels alive: bots fight each other, lose HP, drop out, and do not out-scale the player's expected pace.

## Scope

- Background pairing and seeds, loss damage, streaks, opponent bot damage, elimination, balance envelopes, synergy drafting.

## Non-Goals

- Choosing the player's opponent (SPEC-0015).
- Player HP loss formula (game-flow domain).

## Flow

At `COMBAT_DONE`: the player's opponent bot loses HP if the player won; the other living bots pair up in index order (k, k+1) and fight with seed `rng.int(0x7fffffff)`; losers take damage; streaks update; bots at hp <= 0 release their units.

## Data

- Bot-vs-bot loss damage: `1 + floor(round/3)` + sum of survivor stars; on a draw both take `1 + floor(round/3)`.
- Opponent bot damage on a player win: `max(2, stageDmg + player board.length)`.

## UI Notes

An eliminated bot is shown as "Out" in the lobby list and stays in the list.

## Acceptance Criteria

1. A bot with hp <= 0 at `COMBAT_DONE` gives all its copies back (`releaseUnits`), its roster is cleared, and it never shops or fights again; it stays in the list (shown as "Out"). Tested via conservation. [BOT-014 · implemented+tested · bots.test.ts]
2. Balance envelope with a passive player: after 16 rounds (seeds 1, 7, 42) no bot has a 3-star unit of cost >= 4 and the max bot level is <= 7; at round 12 (seed 3) max level <= 6 and no 3-star unit of cost >= 3. [BOT-015 · implemented+tested · bots.test.ts]
3. Bots draft synergies: after 10 rounds (seeds 1, 7, 42) at least one living bot has an active field tier. [BOT-016 · implemented+tested · missions.test.ts ("rival drafting")]
4. At every `COMBAT_DONE`, living bots other than the player's opponent are paired in index order (k, k+1) and simulated with seed `rng.int(0x7fffffff)`; the loser takes `1 + floor(round/3)` + sum of survivor stars; on a draw both take `1 + floor(round/3)`; streaks update (draw counts as a loss for both); with an odd count one bot sits out (no fight, no streak change). [BOT-017 · implemented · INC-032]
5. The player's opponent bot loses `max(2, stageDmg + player board.length)` HP when the player wins, and nothing when the player loses or draws. [BOT-018 · implemented · INC-010]

## Open Questions

- IMP-BOT-05: Should the odd bot out rotate instead of always being the last in index order? (INC-032)
- IMP-CMB-09: Should the asymmetric damage formulas be unified? (INC-010)
- IMP-BOT-06: Should opponent pairing avoid repeats?
- BOT-017 and BOT-018 are untested: what values should a regression test fix?

## Prompt Notes

- Requirements: BOT-014..018.
- Entities: `Bot`, `CombatResult`, stage damage, streak.
- Approach: reducer-driven; bots fight via the same `simulate` as the player.
- Structure: `src/game/state.ts` (`COMBAT_DONE`), `src/game/bots.ts` (`releaseUnits`), `src/game/combat.ts`.
- Operations: `COMBAT_DONE`.
- Norms: seeded rng only (`rng.int(0x7fffffff)` per background fight); reducer pure; no `Math.random`.
- Safeguards: pool copies conserved on elimination; eliminated bots never act.
- Tests: background pairing, loss damage, streak updates, the odd-bot rule and opponent damage have no direct test.
