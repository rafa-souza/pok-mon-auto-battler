---
id: SPEC-0024
title: Mission campaigns, stage boards and difficulty tuning
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: []
blocks: [SPEC-0025, SPEC-0026]
tests:
  - src/test/missions.test.ts
baseline:
  source: reverse-engineering
  requirements: [MSN-001, MSN-006, MSN-007, MSN-008, MSN-009, MSN-010, MSN-011, MSN-012, MSN-013, MSN-019]
  known_issues: [INC-005, INC-066]
---

# SPEC-0024: Mission campaigns, stage boards and difficulty tuning

## Purpose

Defines the three hand-written story campaigns (Digimon Adventure arcs) and how each stage's fixed enemy squad is built, arranged on the board and tuned by difficulty star. Code: `src/game/missions.ts` (`missionBoard`, `tune`, `arrange`). The run state machine is SPEC-0025; unlocks, persistence and UI are SPEC-0026.

## User Outcome

Each campaign presents a fixed, winnable ramp of enemy squads that gets harder at higher mission stars.

## Scope

- Three campaigns and their stage counts, boss and finale pieces
- `missionBoard(id, stageIndex, star)` output, uids and hex placement
- Star tuning (promotions, reinforcements, copy of strongest ally)
- Enemy row assignment and spill rules
- Difficulty ramp and winnability floor

## Non-Goals

- Player HP and HP-loss multipliers (SPEC-0025)
- Persistence of clears (SPEC-0026)
- Combat resolution (combat spec)
- Balance ceiling (no maximum difficulty is defined)

## Flow

1. A caller asks `missionBoard(id, stageIndex, star)`; the stage index is clamped to the valid range.
2. The stage's hand-written squad is built, then `tune` applies star changes by stage index.
3. `arrange` assigns each enemy a unique hex in rows 0-3, cols 0-6, by attack range; the boss is centred in its row.
4. The resulting `Placed[]` (uids `"<id>-<index>-<n>"`) is used for the fight and for the planning preview.

## Data

| Id | Title / setting | Boss (display) | Stages | Boss stage | Final stage |
|---|---|---|---|---|---|
| devimon | File Island | Devimon (line 56 star 1) | 27 | last (finale) | boss |
| etemon | Server Continent | Etemon (line 43 star 2) | 28 | second-to-last | "return" with MetalEtemon (3 star) |
| myotismon | Odaiba | shown as "Vamdemon" (line 56 star 2) | 28 | second-to-last | "return" with VenomMyotismon (3 star) |

Star tuning (`tune`, from notes):

| Star | Enemy changes by stage index |
|---|---|
| 1 | as written |
| 2 | >= 6: promote 2 minions; >= 14: promote 2 more; >= 8: add reinforcement[0]; >= 16: add [1]; >= 22: copy strongest ally |
| 3 | >= 4: promote 3 minions and add reinforcement[0]; >= 12: promote 2 more; >= 16: promote one champion (2 star cost <= 3 becomes 3 star, highest cost first); >= 10: add [1]; >= 18: add [2]; >= 20: copy strongest ally |

"Promote minion" = a 1 star non-boss, non-boss-line unit with cost <= 3 becomes 2 star, lowest cost first. Row rule: range >= 3 -> row 3, range 2 -> row 2, else row 0; spill: rows < 3 spill to row + 1, row 3 spills to row 2 (differs from the bots', see INC-005). `Placed` = unit placement record (uid, defId, star, local hex).

## UI Notes

None directly (board rendering is SPEC-0030). Stage flavour text shown by the mission track is loosely tied to the squad.

## Acceptance Criteria

1. Each mission has an id in {`devimon`, `etemon`, `myotismon`} and between 24 and 30 stages (actual 27/28/28). [MSN-001 · implemented+tested · missions.test.ts]
2. `missionBoard(id, stageIndex, star)` returns `Placed[]` for the stage with uids `"<id>-<index>-<n>"`, clamps the stage index, and places every enemy on a unique hex inside rows 0-3 and cols 0-6, for every stage and star. [MSN-006 · implemented+tested · missions.test.ts]
3. Star tuning follows the table above; stage 0 is identical at star 1 and star 3; at the finale star 3 has more units than star 1 and includes the boss at its star; at devimon stage 26 star 3 has more evolved units than star 1. Individual thresholds are not asserted. [MSN-007 · implemented+tested (partly) · missions.test.ts]
4. The boss piece is never promoted or copied and is centred in its row. [MSN-008 · implemented · none]
5. Enemy rows: range >= 3 -> row 3, range 2 -> row 2, otherwise row 0; spill rows < 3 -> row + 1, row 3 -> row 2. This differs from the bots' placement rule (INC-005). [MSN-009 · implemented · none]
6. Stage 0 of each mission has exactly one enemy, cost 1 and 1 star. [MSN-010 · implemented+tested · missions.test.ts]
7. At star 1, stage 9 has >= 6 units, stage 17 >= 7 and the finale >= 8; per mission >= 12 stages contain an evolved (>= 2 star) unit and >= 2 stages contain a 3 star; the Devimon "Andromon" stage has exactly one defId 30 at 3 star, >= 2 two-stars and >= 4 one-stars. [MSN-011 · implemented+tested · missions.test.ts]
8. The boss piece (`bossPiece.defId/star`) is on the board at the boss stage; the boss form name equals `mission.boss` except myotismon, shown as "Vamdemon"; the final etemon/myotismon stages show 3 star "MetalEtemon" / "VenomMyotismon". [MSN-012 · implemented+tested · missions.test.ts]
9. No walls: a shop-legal "modest team" (costs 1-3, level and stars scaled by stage, assuming 6 XP per stage) beats every stage of every mission at star 1 in at least 4 of 12 seeds (0..11). Stars 2 and 3 are not covered. [MSN-013 · implemented+tested (star 1 only) · missions.test.ts]
10. Stage flavour text is loosely tied to the squad (for example a "Kuwagamon" stage fielding KUNEMON 2 star; a TOKOMON filler in the Etemon arc); text accuracy is not a rule (INC-066). [MSN-019 · implemented (oddity) · none]

## Open Questions

- IMP-MSN-03: is 33% (4 of 12 seeds) the right winnability floor, and should a ceiling exist?
- Star 2/3 winnability is not tested; what is the intended floor there?
- Should placement rules be shared between missions and bots (INC-005)?
- Stage counts and line ids are partly from notes only; are they stable content or tunable?

## Prompt Notes

- Requirements: Hand-written, deterministic stage boards per mission and star; no randomness.
- Entities: Mission, stage, `Placed`, `bossPiece`, star tuning.
- Approach: Keep stage data in `missions.ts`; tuning is a pure function of (stage index, star).
- Structure: `src/game/missions.ts`; `src/test/missions.test.ts`.
- Operations: Read-only baseline; to change content edit stage tables and re-run missions.test.ts.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test.
- Safeguards: Boss never promoted or copied; all enemies stay inside the enemy half and on unique hexes.
- Tests: Missing: star 2/3 winnability, individual tuning thresholds, boss centring (MSN-008), row/spill rule (MSN-009).
