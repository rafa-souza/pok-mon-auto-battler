# Backlog — now / next / later

> Seeded on 2026-12-02 from the reverse-engineering baseline. Each item is a
> candidate for `/shape`, which turns it into a `draft` → `ready` spec; nothing
> here is a spec yet. Sources: `INC-NNN` → [known-inconsistencies](../system/known-inconsistencies.md),
> `H#` → [test-coverage](../system/test-coverage.md) §3, `IMP-*` →
> [inbox note](../inbox/2026-12-02-implicit-decisions.md), `ONL-NNN` → the
> roadmap's online items (listed in [release-plan](release-plan.md)).
>
> The baseline specs (`docs/specs/`, all `implemented`) describe what exists
> today; items below change or protect that behaviour.

## Now — harness foundation

Goal: make the current behaviour safe to change before adding features.

| ID | Item | Why | Sources |
| --- | --- | --- | --- |
| BL-001 | Decide the package manager and remove the other lockfile | `bun.lock` and `package-lock.json` are both tracked; `/setup-harness` stops on two lockfiles, and CI cannot be written until one owns the repo. Human decision. | INC-045 |
| BL-002 | Run `/setup-harness` on the decided stack (hooks, docs-check, justfile, CI), preserving ESLint, Prettier and Vitest | No hooks or CI exist today. The setup must merge into the existing config, never replace it. | INC-050, setup-harness |
| BL-003 | Git-ignore `.env` before any Lovable Cloud key exists | Only `*.local` is ignored today. | INC-049, ONL-008 |
| BL-004 | Add an injectable seed seam for new game / mission / fight | Seeds come from `Date.now()` in `Game.tsx` (4 call sites); a harness cannot reproduce a run. | INC-023, IMP-ARCH-02 |
| BL-005 | Full-run determinism test: seed + action log ⇒ identical state | The core invariant behind AGENTS.md and online replay is only tested per module. | H1, IMP-ARCH-01 |
| BL-006 | Make uid ordering one locale-independent comparator | Combat uses `<`, skills use `localeCompare`; orders can differ across clients. | INC-003, H8 |
| BL-007 | Define the legal actions per phase and enforce them in the reducer | `BUY` works during combat; `REROLL`/`BUY_XP`/`TOGGLE_LOCK` work on the title and game-over screens. A harness and bot driver need a precise legal-action set. | INC-015, H3 |
| BL-008 | Bounds-check `MOVE` (board column, bench index) | A crafted action can place a unit at col 99 or bench slot 20. | INC-011 |
| BL-009 | Triage the implicit-decisions inbox note | 62 unrecorded decisions; confirming them is a prerequisite for ADRs (none written yet). Run `/triage`, then `/log-decision` only for what the team confirms. | IMP-* |

## Next — coverage and layering

| ID | Item | Why | Sources |
| --- | --- | --- | --- |
| BL-010 | Test the standard `COMBAT_DONE` numbers (HP loss, opponent damage, streak, income) | None of them is asserted today. | H2, INC-062 |
| BL-011 | Test `REROLL`, `BUY_XP`, `TOGGLE_LOCK`, `SELL` reducer actions | Core economy verbs with no reducer test. | H4, INC-062 |
| BL-012 | Pool conservation with an active player | Only proved with a passive player. | H5, INC-052 |
| BL-013 | Move mission-clear persistence out of `src/game` behind a storage port, triggered by the reducer | The pure core touches `localStorage`; the UI decides when a clear is saved. | INC-022, INC-024, IMP-ARCH-06, H6 |
| BL-014 | Test mission HP formula and star 2/3 difficulty | Mission balance is barely asserted (≥ 4/12 wins, star 1 only). | H6, INC-055 |
| BL-015 | Derive UI rule numbers from `rules.ts` (streak steps, interest cap, level cap, merge cost, max HP) | Panels/UnitCard/SpellLayer copy rule numbers; the income preview uses the wrong streak. | INC-007, INC-009, INC-020, INC-021, INC-065 |
| BL-016 | Combat micro-fight tests (armor, mana, draw, aura, chain, splash, synergy stats) | Combat rules are only tested through large fights. | H7, INC-056, INC-060 |
| BL-017 | Decide stun/slow: implement or delete | Counted down but never set (dead). | INC-001 |
| BL-018 | Unify merge and placement logic between player, bots and missions | Three copies with different spill rules. | INC-004, INC-005 |
| BL-019 | Data integrity test: roster order, role/spell tables, sprite paths (case-sensitive) | Positional coupling by `id-1`; `champion/tyranomon.gif` breaks on case-sensitive hosts. | H9, INC-028, INC-029 |
| BL-020 | Bot decision unit tests (offer value, worth threshold, interest floor, placement) | Only aggregate envelopes are tested. | H12, INC-052 |
| BL-021 | Presentation timing contract test (held damage always released; digivolution queue drains) | Timings are synced by hand (3200 ms, 800 ms, 280 ms). | H10, INC-026, INC-027, INC-040 |
| BL-022 | Drag/drop resolution test for the tilted board; unify the 82/88 sprite frame | Geometric heuristics with no test; two frame constants. | H11, INC-008 |
| BL-023 | Fix pattern labels that don't match targeting (barrage, wave) and the area lists | Player-facing text promises "all enemies" but hits 2/3/5. | INC-006, INC-017 |
| BL-024 | Split rng streams (player shop / bots / combat) and advance the mission fight seed | Bot changes reshuffle the player's shops; mission fight and next shop share a seed. | IMP-ARCH-04, INC-016 |

## Later — online rounds and cleanup

| ID | Item | Why | Sources |
| --- | --- | --- | --- |
| BL-025 | Sign-in with Lovable Cloud | Roadmap "next step". | ONL-001 |
| BL-026 | Rooms with join codes (2–8 players) | Roadmap; the player count is only in the Lovable plan. | ONL-002 |
| BL-027 | Online rounds: pairings between real players, battles replayed from a shared seed | Roadmap; depends on BL-004..BL-007 and BL-024. | ONL-003, ONL-004, ONL-005, ONL-006 |
| BL-028 | Measure the north-star metric (games played to final placement per day) | No telemetry exists. | INC-051 |
| BL-029 | Align README, package name and brand names with the Digimon game | README and plan are still Pokémon-themed; three different product names. | INC-041, INC-042, INC-043, INC-044, INC-046 |
| BL-030 | Remove dead code: `AttackProjectile`, unused move defaults, React Query provider, unused shadcn kit | Dead surface hides the real dependencies. | INC-018, INC-019, INC-037, INC-038 |
| BL-031 | Review asset licensing before a public deploy (sprites, theme music, robots) | Third-party IP on a crawlable deploy. Human decision. | INC-048 |
| BL-032 | Error-capture and SSR 500 layers cleanup | Shared global error slot; two overlapping 500 layers. | INC-035, INC-036, H13 |
| BL-033 | Tidy styles.css (duplicate reduced-motion blocks, unused dark variant) | Hygiene. | INC-039 |
| BL-034 | Strengthen weak tests flagged in the baseline | Titles promise more than they assert. | INC-053, INC-054, INC-057..INC-061, INC-063 |
| BL-035 | Ally-targeted skills (`skillTargets` ignores allies; `CombatEvent.ally` never set) | Declared but not implemented; decide if it is wanted. | INC-030 |
| BL-036 | Bye rule for odd bot counts (last bot always sits out) | Unrecorded rule; decide fairness. | INC-032 |
| BL-037 | Shop lock lifetime (auto-unlock after a round?) | Lock never resets; UI copy says "for next round". | INC-033, IMP-ECON-04 |
