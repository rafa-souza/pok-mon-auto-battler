# Test Coverage

Shows which domain requirements are covered by `src/test/*` and what a development harness needs that is not tested yet. 13 test files, about 57 `it`/`it.each` cases (counted by grep). All tests are pure-logic tests except `app-routing.test.tsx` (router matching) and `sprites.test.ts` (sprite-sizing maths); **no React component is rendered by any test**.

## 1. Test files → requirement IDs

| Test file | Cases | Module(s) under test | Requirement IDs covered |
|---|---|---|---|
| `app-routing.test.tsx` | 1 | `routeTree.gen` | APP-001 |
| `bots.test.ts` | 2 | `bots`, `state` (`newGame`, `FIGHT`/`COMBAT_DONE` loop), `rules` | ECON-014, ECON-015, ECON-016, BOT-002, BOT-003 (partial), BOT-004 (bounds), BOT-010, BOT-011, BOT-013, BOT-014, BOT-015, FLOW-003, FLOW-011, MERGE-013 |
| `digivolution.test.ts` | 3 | `state` (`mergeUnits`, `BUY`, `DIGIVOLUTION_DONE`, `NEW_GAME`) | MERGE-001, MERGE-003, MERGE-004, MERGE-006, MERGE-007, MERGE-008, BOARD-009, ECON-017 |
| `impacts.test.ts` | 2 | `combat` (`simulate`, `heldDamage`, `impactKey`) | CMB-020, CMB-021, UI-013 (maths only) |
| `missions.test.ts` | 8 | `missions`, `state` (`startMission`, reducer), `combat`, `data`, `rules` | MSN-001, MSN-002, MSN-003, MSN-006, MSN-007, MSN-010, MSN-011, MSN-012, MSN-013, MSN-014 ("hp decreases" only), MSN-015, BOARD-001, BOT-016, DATA-003 |
| `pathfinding.test.ts` | 1 | `combat` movement | CMB-009, CMB-027 |
| `roles.test.ts` | 4 | `data` (`ROSTER`, `baseStats`), `roles` | SYN-010, ROLE-005, DATA-004 |
| `rules.test.ts` | 14 | `rules`, `combat`, `rng`, `state` | ECON-003, ECON-004, ECON-005, ECON-010, ECON-012, ECON-013, ECON-014, ECON-019 (`sellValue` only), MERGE-001, SYN-002, SYN-003, CMB-001, CMB-011, BOARD-003 |
| `shopdrop.test.ts` | 3 | `state` `BUY{to}` | BOARD-009, BOARD-010, ECON-017 |
| `skills.test.ts` | 11 | `skills`, `moves`, `combat`, `data` | SKL-001, SKL-002, SKL-003, SKL-004, SKL-005, SKL-006, SKL-007, SKL-010, SKL-012, SKL-013, SKL-017, SKL-018, CMB-001, CMB-013, CMB-019, CMB-020, DATA-003 |
| `sprites.test.ts` | 2 | `components/game/sprite-sizing` | UI-010, UI-011 |
| `start.test.ts` | 2 | `state` (`initialState`, `NEW_GAME`), `rules` (`addXp`) | ECON-001, ECON-008, FLOW-003 |
| `swaps.test.ts` | 4 | `state` `MOVE` | BOARD-003, BOARD-004, BOARD-008 |
| `setup.ts` | — | jsdom stubs (`scrollTo`, `matchMedia` → false) | — |

## 2. Domain spec × coverage matrix

Status counts per domain file (from the requirement tables; `impl+tested` = `implemented+tested`).

| Domain spec | Reqs | impl+tested | implemented | partial | dead | doc-only | planned | Requirements **not** covered by any test |
|---|---|---|---|---|---|---|---|---|
| [economy-shop](../specs/README.md#economy-shop) | 29 | 13 | 15 | 1 | 0 | 0 | 0 | ECON-002, 006, 007, 009, 011, 018, 020, 021, 022, 023, 024, 025, 026, 027, 028, 029 |
| [board-placement](../specs/README.md#board-placement) | 17 | 6 | 9 | 2 | 0 | 0 | 0 | BOARD-002, 005, 006, 007, 011, 012, 013, 014, 015, 016, 017 |
| [merge-digivolution](../specs/README.md#merge-digivolution) | 16 | 7 | 9 | 0 | 0 | 0 | 0 | MERGE-002, 005, 009, 010, 011, 012, 014, 015, 016 |
| [combat](../specs/README.md#combat) | 28 | 8 | 19 | 0 | 1 | 0 | 0 | CMB-002..008, 010, 012, 014..018, 022..026, 028 |
| [skills-moves](../specs/README.md#skills-moves) | 20 | 12 | 5 | 1 | 2 | 0 | 0 | SKL-008, 009, 011, 014, 015, 016, 019, 020 |
| [synergies-roles](../specs/README.md#synergies-roles) | 18 | 4 | 13 | 1 | 0 | 0 | 0 | SYN-001, 004..009, 011; ROLE-001..004, 006, 007 |
| [bots](../specs/README.md#bots) | 20 | 9 | 11 | 0 | 0 | 0 | 0 | BOT-001, 005..009, 012, 017..020 |
| [missions](../specs/README.md#missions) | 20 | 10 | 10 | 0 | 0 | 0 | 0 | MSN-004, 005, 008, 009, 014 (numbers), 016..020 |
| [roster-data](../specs/README.md#roster-data) | 15 | 2 | 11 | 0 | 0 | 2 | 0 | DATA-001, 002, 005..015 |
| [game-flow](../specs/README.md#game-flow) | 17 | 2 | 13 | 0 | 0 | 1 | 1 | FLOW-001, 002, 004..010, 012..017 |
| [presentation](../specs/README.md#presentation) | 27 | 3 | 23 | 0 | 1 | 0 | 0 | everything except UI-010, UI-011, UI-013 (maths) |
| [app-shell](../specs/README.md#app-shell) | 21 | 1 | 16 | 0 | 2 | 2 | 0 | everything except APP-001 |
| [online-multiplayer](../backlog/release-plan.md) | 8 | 0 | 1 | 0 | 0 | 1 | 6 | all (planned) |
| **Total** | **256** | **77** | **155** | **5** | **6** | **6** | **7** | |

## 3. Untested areas that matter for a harness

Ordered by harness value: what a harness would need to rely on, or would most likely break.

| # | Area | Why it matters | Requirement IDs | Suggested first assertion |
|---|---|---|---|---|
| H1 | **Full-run determinism** (seed + action log ⇒ identical state) | It is the core invariant (AGENTS.md R1/R2) and the basis for online replay, but only `rollShop` and `simulate` are tested in isolation. | FLOW-013, ECON-022, ECON-023, BOT-020 | Replay a scripted action list from the same seed twice → deep-equal final state |
| H2 | **Standard `COMBAT_DONE` numbers** | Player HP loss, opponent damage, bot-vs-bot damage, streak, income: none asserted. | FLOW-007, FLOW-008, BOT-017, BOT-018, ECON-003 (reducer), ECON-006 | Hand-built state + fixed `combat` result → exact hp/gold/streak |
| H3 | **Action legality per phase** | Guards are uneven (INC-015); a harness or bot driver needs a precise legal-action set. | ECON-009, ECON-020, ECON-021, BOARD-005, BOARD-006, MERGE-014 | Table-driven test: every action × every phase → accepted / no-op |
| H4 | `REROLL`, `BUY_XP`, `TOGGLE_LOCK`, `SELL` actions | They are core economy verbs with no reducer test. | ECON-009, ECON-019 (action), ECON-020, ECON-021 | Gold delta, pool delta, lock persistence |
| H5 | Pool conservation with an **active** player (buy/sell/reroll/merge) | Today it is only proved with a passive player. | ECON-016 | Random legal actions (seeded) + invariant check each step |
| H6 | Mission HP formula and star multipliers; storage | Mission balance and persistence are untested; `localStorage` is used inside the core. | MSN-004, MSN-014, MSN-016 | `finishMission` with a fixed combat → exact hp for stars 1/2/3 |
| H7 | Combat rules in isolation | Armor, mana gain, cast-ignores-range, timeout/draw, aura heal/shield, chain decay, splash, healOnHit, synergy stat application. | CMB-006..008, CMB-011 (draw), CMB-016..018, SYN-004..006 | Micro-fights with 1v1 fixed units and assertions on frame values |
| H8 | Cross-module uid ordering | `<` vs `localeCompare` (INC-003); mixed-case and numeric uids. | CMB-003, SKL-010 | Recipients identical with uids such as "a10"/"a9"/"B1" |
| H9 | Data integrity | The positional coupling (`LINE_ROLE`, `SPELL_LINES` vs `LINES`), every sprite path existing on disk (case-sensitive), metrics for every path. | DATA-001, DATA-006, DATA-007, DATA-009, DATA-010 | Lengths = 65; every `def.sprites[i]` is in `sprite-metrics.json` and in `public/sprites` |
| H10 | Presentation timing contract | ImpactHold/SpellLayer release must never withhold damage forever; the digivolution queue must drain. | UI-013..UI-015, MERGE-010, MERGE-011 | Render with fake timers: all held damage is released ≤ 3.2 s after the event |
| H11 | Drag/drop resolution | The tilted board relies on geometric heuristics (2.25 threshold, sprite frame 82/88). | UI-004, UI-005, UI-006, BOARD-014 | jsdom test of `dropTarget` with stubbed rects |
| H12 | Bot decision rules | Offer value, worth threshold, interest floor, roll counts and placement are all untested (only aggregate envelopes are). | BOT-005..BOT-009, BOT-012 | Unit tests on `shopBot` with a scripted rng/pool |
| H13 | Routing/SSR render | Only route matching is tested; the SSR render of `Game` (browser-API guards) is not. | APP-001, APP-006..APP-008 | Render `/` on the server without throwing |

## 4. Test hygiene notes

- Several tests encode balance numbers that exist **only** in tests (missions winnability ≥ 4/12, bot level ≤ 6 at round 12 and ≤ 7 at round 17, "modest team" plan, 6 XP per stage). Treat them as spec (they are listed under MSN-013, BOT-015).
- Tests depend on specific roster ids (1, 3, 6, 7, 9, 13, 19, 20, 27, 28, 30, 51, 57, 58, 59, 62, 65). Reordering `LINES` breaks them silently (INC-029).
- `setup.ts` makes every `matchMedia` false (desktop, motion allowed) and does not reset `localStorage`.
- Weak or misleading tests are listed in [inconsistencies.md](known-inconsistencies.md) INC-052..INC-063.
