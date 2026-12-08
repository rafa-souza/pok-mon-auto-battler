# Inconsistencies

Contradictions, duplicated logic, dead features, doc drift, weak tests and layering violations found during reverse engineering. **Severity** is rated for future harness work (high = a harness would hit it or depend on it; med = it will cause confusion or flaky/incorrect specs; low = cosmetic/hygiene). **Check** = `verified in source` (a targeted source read confirmed or refuted it) or `from notes only`.

Two notes claims were **refuted** by the source check (INC-013, INC-014), and two test-note ambiguities were resolved (see the end of this file).

## Code vs code

| ID | Area | Description | Evidence | Severity | Check |
|---|---|---|---|---|---|
| INC-001 | combat | `stun` and `slow` are initialised to 0 and counted down (slow would scale cooldown by 0.7; stun skips the turn; `FrameUnit.stunned` is emitted), but nothing ever sets them. The features are dead. | `combat.ts` L77–80, 144–147, 210–212, 284 | med | verified in source |
| INC-002 | combat/skills | Hex distance is written twice: `combat.hexDist` + `cube` and `skills.distance` + `point`. | `combat.ts`, `skills.ts`; notes | low | from notes only |
| INC-003 | determinism | uid ordering differs: combat sorts with `a.uid < b.uid ? -1 : 1` (code-unit order, never 0), while skills breaks ties with `a.uid.localeCompare(b.uid)`, which depends on locale/ICU. The two orders can disagree (case, digits) and `localeCompare` can differ between clients, which threatens shared-seed online replay. | `combat.ts` sort; `skills.ts` L22 `byUid` | high | verified in source |
| INC-004 | merge | Merge logic is duplicated: `state.mergeUnits` (player, emits events, keeps the board unit) and `bots.mergeList` (bots, no events, different data shape). | `state.ts`, `bots.ts`; notes | med | from notes only (state side verified) |
| INC-005 | placement | Row/column placement is duplicated with different spill rules: `bots.place`/`spreadCols` (row 0 → 1, others → row − 1, default col 3) vs `missions.arrange`/`spreadCols` (row < 3 → row + 1, row 3 → 2; `spreadCols(0)` returns `[]`). Both hard-code rows 0/2/3 instead of deriving them from `BOARD_ROWS`. | `bots.ts`, `missions.ts`; notes | med | from notes only |
| INC-006 | combat/moves | Two different "area" lists: `combat.ts` area = geyser, slam, smite, rain, cone, cloud, nova, barrage, wave (sets the `ability: "blast"` label and splash eligibility); `moves.ts` blast (radius) = geyser, slam, smite, rain, cloud, rift. Rift is labelled "strike"; cone/nova/barrage/wave are labelled "blast". Splash only bites where `move.splash < 1` (geyser/slam/smite/rain), so the mechanics agree but the labels do not. | `combat.ts` L238–247; `moves.ts` L259–311 | low | verified in source |
| INC-007 | economy | `BUY_XP` checks `s.level >= 9` (literal) instead of `MAX_LEVEL`. `Panels.tsx` also hard-codes 9 (XP button, ShopOdds). | `state.ts` `BUY_XP`; `Panels.tsx` L315, 337, 344, 352 | low | verified in source |
| INC-008 | UI | The drag preview's fallback sprite frame is 82 px (`drag.ts`) while Board's `SPRITE_FRAME` is 88 (scaled). `sprites.test.ts` also uses 82. | `drag.ts` L10; `Board.tsx` L19 | low | verified in source |
| INC-009 | economy/UI | The income preview uses the **current** streak; the reducer pays income with the streak **after** the fight (and the gold before income). The preview is wrong whenever the fight changes the streak bracket. | `Panels.tsx` `Economy`; `state.ts` `COMBAT_DONE` | med | verified in source |
| INC-010 | game flow | Damage is asymmetric. The player loses `stageDmg + Σ enemy survivor stars`; the opponent bot loses `max(2, stageDmg + player board.length)` (units fielded, not survivors); bot-vs-bot uses survivor stars. | `state.ts` `COMBAT_DONE` | med | verified in source |
| INC-011 | board | `MOVE` only bounds-checks the board **row**. Board column and bench index are not validated, so a crafted action could place a unit at col 99 or bench slot 20. | `state.ts` `MOVE` | med | verified in source |
| INC-012 | game flow | The reducer accepts `FIGHT` with an empty board (the UI disables the button). `FIGHT` with zero living bots would crash (`pick` undefined); this is unreachable today. | `state.ts` `FIGHT`; `Game.tsx` | med | verified in source |
| INC-013 | notes correction | The notes claimed the player and bot streaks treat a draw differently. **Refuted**: the player (`nextStreak(s, won)`), the opponent (`nextStreak(s, !won && winner !== null)`) and bot-vs-bot all count a draw as a loss. | `state.ts` | low | verified in source |
| INC-014 | notes correction | The notes put bot skill at "0.09..0.86 in practice". **Refuted**: the formula `0.35 + ((i*37)%60)/100` for i = 0..6 gives 0.35, 0.72, 0.49, 0.86, 0.63, 0.40, 0.77. | `state.ts` `newGame` | low | verified in source |
| INC-015 | reducer guards | Phase guards are missing or uneven. `REROLL`, `BUY_XP`, `TOGGLE_LOCK`, bench `SELL` and bench↔bench `MOVE` work in any phase (including `title`/`over`). `BUY` is allowed during `combat` (it can merge and change the board mid-replay). `MOVE` to/from board and board `SELL` are planning-only. | `state.ts` | high | verified in source |
| INC-016 | determinism | Mission `FIGHT` passes `rng.seed()` before any draw, so combat seed = `state.seed`, and the stored seed is not advanced. `finishMission` then rolls the next shop from the same seed. The streams are correlated (deterministic, but not independent). | `state.ts` `FIGHT`, `finishMission` | med | verified in source |
| INC-017 | skills/UI | `PATTERN_LABEL` says barrage = "All enemies" and wave = "Sweeps the board", but both hit the nearest 2/3/5 enemies. | `moves.ts`; `skills.ts` | med | from notes only |
| INC-018 | skills | `moves.ts` `DEFAULTS.dmg`, `.splash` (e.g. 0.6) and `.heal` (aura 60) are dead; `Move` hard-codes splash 0.55 and aura heal 0.5. The `Projectile` type is defined in moves.ts but only used by the dead `AttackProjectile`. | `moves.ts` L85–128, 311–315 | low | verified in source |
| INC-019 | UI | `AttackProjectile.tsx` has no importer. | grep: only the file itself matches | low | verified in source |
| INC-020 | layering | Game rules are copied into the UI: SpellLayer decides melee as `baseStats().range <= 1`; UnitCard computes merge cost `3 ** (n - star)`; Opponents uses hp as a percentage (assumes 100 max HP); Panels repeats interest/streak/level rules. | `SpellLayer.tsx`, `UnitCard.tsx`, `Panels.tsx` | med | from notes only (Panels verified) |
| INC-021 | layering | Panels hard-codes rule numbers as text and literals: `[3,5,7]` streak steps, "max 5", `min(50, ...)`, level 9. These are not derived from `rules.ts`. | `Panels.tsx` L315–414 | low | verified in source |
| INC-022 | layering | The pure game core does browser I/O: `missions.ts` reads/writes `localStorage` (`digi-tactics-mission-clears`) with an SSR guard. | `missions.ts` L1070 | med | verified in source |
| INC-023 | layering/determinism | Seeds are generated in the UI with `Date.now() >>> 0` (4 call sites). Fine as an entropy source, but a harness needs an injectable seed and there is no seam for it. | `Game.tsx` L75, 123, 162, 188 | high | verified in source |
| INC-024 | layering | Mission clear persistence is triggered by a UI effect (`phase === "over" && missionCleared` → `recordClear`), not by the reducer, so the state machine cannot see progression. | `Game.tsx` | med | from notes only |
| INC-025 | presentation | `spell-fx.ts` keeps module-level mutable `report` and `castScale`. Overlapping `play()` calls overwrite them, so charge effects of different power are scaled wrongly. | `spell-fx.ts` | med | from notes only |
| INC-026 | presentation | The digivolution `onComplete` can fire twice (timer + dialog close). It is harmless only because `DIGIVOLUTION_DONE` acknowledges the head only (MERGE-007). | `Digivolution.tsx`; `state.ts` | low | verified in source (reducer side) |
| INC-027 | presentation | `ImpactHold` sets state during render when `combat` changes; the `useMemo` deps leave out `epoch`. Fragile. | `impact-hold.tsx` | low | from notes only |
| INC-028 | data/assets | Sprite path oddities: the folder does not match the star (e.g. id 33 3rd form in `champion/`, id 39 1st form `champion/Numemon.gif`, id 46 1st form `rookie/`, id 61 2nd form in `champion/`). Mixed case `champion/tyranomon.gif` will break on case-sensitive hosting if the file is cased differently. `STAGE_SIZE` relies on the folder. | `data.ts`, `sprite-sizing.ts` | med | from notes only |
| INC-029 | data | Silent positional coupling: `LINE_ROLE[id-1]` and `SPELL_LINES[id-1]` must match the order of `LINES` in `data.ts`; nothing checks it except indirect tests. | `roles.ts`, `spell-roster.ts`, `data.ts` | med | from notes only |
| INC-030 | skills/combat | `skillTargets(..., _allies)` ignores allies, and `CombatEvent.ally` is declared but never set. Ally skills are not implemented. | `skills.ts`, `combat.ts` | low | verified in source (`allies` passed but unused) |
| INC-031 | synergies | The `SYNERGY_VALUES` comment says nature = "all stats"; combat applies it only to maxHp/atk/power (the player-facing text matches combat). | `rules.ts` L132; `combat.ts` | low | verified in source |
| INC-032 | bots | With an odd number of other living bots, one bot sits out each round (no fight, HP loss or streak change); it is always the last one in index order. | `state.ts` pairing loop | low | verified in source |
| INC-033 | economy | A locked shop stays locked across rounds (the lock is never reset), and slots already bought stay `null` until a reroll or unlock. | `state.ts` | low | verified in source |
| INC-034 | purity | Pool mutability is mixed: `rollShop` and `shopBot` mutate the pool they receive; the reducer copies first. A caller that forgets to copy breaks purity. | `rules.ts`, `bots.ts`, `state.ts` | low | verified in source (`rollShop` `pool[id]--`) |
| INC-035 | app shell | `error-capture` keeps one global "last error" slot shared by concurrent SSR requests (5 s TTL), so it can attribute the wrong error. | `lib/error-capture.ts` | low | from notes only |
| INC-036 | app shell | There are two overlapping 500-page layers (`start.ts` middleware and `server.ts` h3 normalisation); the latter relies on an h3 body quirk. | `start.ts`, `server.ts` | low | from notes only |
| INC-037 | app shell | React Query (provider, per-request client) is set up but never used. | grep: no `useQuery`/`createServerFn` | low | verified in source |
| INC-038 | UI kit | 46 shadcn components are shipped; the game uses only button, dialog and hover-card. `useIsMobile` is only used by the unused sidebar. Notes marked most kit files "no deviation" without reading their bodies. | grep of `@/components/ui/` imports | low | verified in source |
| INC-039 | styles | `styles.css` has two separate `prefers-reduced-motion` blocks, repeated `.evo-new`/`.evo-text` rules, and an unused `dark` variant (`:root` is already dark). Field/FX class names must match TS ids by convention. | `styles.css` | low | from notes only |
| INC-040 | timing | Magic timings must stay in sync by hand: Digivolution 3200 ms vs the CSS `evo-*` durations; SpellLayer safety 3200 ms, labels 800 ms; struck flash 280 ms. | `Digivolution.tsx`, `SpellLayer.tsx`, `impact-hold.tsx`, `styles.css` | low | from notes only |

## Code vs docs

| ID | Area | Description | Evidence | Severity | Check |
|---|---|---|---|---|---|
| INC-041 | docs | README is titled "Pokémon Auto Battler", says `npm i`, mentions `main` and a placeholder repo URL. The game is Digimon and uses bun (bunfig). | `README.md` | low | from notes only |
| INC-042 | docs | `package.json` name is the Lovable template slug `tanstack_start_ts`. | `package.json`, `.lovable/project.json` | low | from notes only |
| INC-043 | docs | The Lovable plan is entirely Pokémon-themed: React Three Fiber board (the code uses pixi.js v7 + gsap + CSS 3D tilt), PokeAPI sprites (local GIFs used), "mana bars" (code `mana`, UI "Cast energy", roadmap "energy"), a roster of about 40 (65 in code). The filename contains "é". | `.lovable/plan/...`; `package.json` | low | from notes only |
| INC-044 | naming | Pokémon-era identifiers remain in code: `PokeType`, `PokemonDef`, "pokémon ids" comments in `rules.ts`. | `data.ts`, `rules.ts` L98 | low | verified in source (rules comment) |
| INC-045 | tooling | Both `bun.lock` and `package-lock.json` are tracked; bunfig implies bun while README says npm. Lockfile drift risk for CI. | root | med | from notes only |
| INC-046 | branding | Names differ: "Digi Tactics" (UI/head), "Digimon-auto-battler" (repo), "Pokémon Auto Battler" (README); `twitter:site @Lovable`. The storage key `digi-tactics-mission-clears` ties persistence to the brand name. | `__root.tsx`, `Game.tsx`, `missions.ts` | low | from notes only |
| INC-047 | synergies | The plan says "bonuses at 2/4/6 units"; nightmare uses 3/6/9. | plan; `rules.ts` COUNTS | low | verified in source |
| INC-048 | legal | Sprites are Bandai Namco property and the README credits text that is missing ("others listed above"). The `brave-heart.mp3` theme may be copyrighted. A public, crawlable deploy (robots allow-all) raises exposure. | `public/sprites/README.md`, `src/assets/*.json`, `robots.txt` | med (non-harness) | from notes only |
| INC-049 | security | `.env` is not git-ignored (only `*.local`); this becomes a risk when Lovable Cloud keys arrive. | `.gitignore` | med | from notes only |
| INC-050 | docs | AGENTS.md R1 says the "UI only dispatches actions", which INC-020..INC-024 contradict. R6–R9 read like changelog entries rather than rules. AGENTS.md does not mention tests, lint or the package manager. | `AGENTS.md` | med | from notes only |
| INC-051 | product | The north-star metric (games played to final placement per day) has no telemetry to measure it. | `.lovable/north-star`; `package.json` | low | from notes only |

## Code vs tests (weak or misleading tests)

| ID | Area | Description | Evidence | Severity | Check |
|---|---|---|---|---|---|
| INC-052 | bots | `bots.test.ts`'s title says bots pay "same gold and xp costs", but it only asserts copy conservation and ranges. The player is passive in every scenario. | `bots.test.ts` | med | from notes only |
| INC-053 | pathfinding | The pathfinding test only asserts that the trapped unit moved within frames 1–4, not that the route is valid or reaches the enemy; there is no "no path" case. (The notes' concern that the enemy and an ally share hex (0,3) is **refuted**: local (0,3) maps to grid (4,3) for home and (3,3) for away.) | `pathfinding.test.ts`; `combat.ts` `toGrid` | med | verified in source |
| INC-054 | economy | `shopdrop.test.ts` does not assert gold deduction, slot clearing, an occupied target, a full bench, or a merge via drop. | `shopdrop.test.ts` | med | from notes only |
| INC-055 | missions | The winnability bar is lenient (≥ 4/12 wins, star 1 only); there is no upper difficulty bound; star 2/3 are untested; mission HP-loss numbers are untested ("hp decreases" only). | `missions.test.ts` | med | from notes only |
| INC-056 | combat | The poison test's name says "remains active" but it checks a single frame after the cast (no duration or expiry check). | `skills.test.ts` | low | from notes only |
| INC-057 | roles | `roles.test.ts` `timeToCast` hard-codes 10 mana per attack instead of importing it from the engine, and ignores mana gained from damage taken. | `roles.test.ts` | low | from notes only |
| INC-058 | UI | `sprites.test.ts` covers only (id 1, star 1/2) with weak `not.toBe` assertions; the mirroring formula is not checked exactly. | `sprites.test.ts` | low | from notes only |
| INC-059 | start | `start.test.ts` does not assert the `XP_PER_ROUND` value, HP, round or shop size. | `start.test.ts` | low | from notes only |
| INC-060 | combat | `impacts.test.ts` checks one impact only (first found); there is no multi-impact accumulation, shield-only impact or frame-boundary check. | `impacts.test.ts` | low | from notes only |
| INC-061 | rules | `rules.test.ts` names "tier 1" what the API calls index 0; the capacity test is filed under the "determinism" describe block; there are imports mid-file. | `rules.test.ts` | low | from notes only |
| INC-062 | coverage | Important reducer paths have no test at all: standard `COMBAT_DONE` HP/income/streak numbers, `REROLL`, `BUY_XP`, `TOGGLE_LOCK` and lock persistence, the `SELL` action, opponent choice, bot-vs-bot fights, game over/placement, mission HP multipliers, `localStorage` clears, and every React component except sprite sizing. | `src/test/*` | high | from notes only |
| INC-063 | routing | `app-routing.test.tsx` only checks that `/` matches a non-root route; no 404 case and no check of which component renders. | `app-routing.test.tsx` | low | from notes only |

## Minor / data oddities

| ID | Area | Description | Evidence | Severity | Check |
|---|---|---|---|---|---|
| INC-064 | missions | `stageLabel(id, i)` returns the stage object, not a label string. | `missions.ts` | low | from notes only |
| INC-065 | UI | The Opponents HP bar uses raw hp as a percentage width; correct only while max HP = 100. | `Panels.tsx` `Row` | low | from notes only |
| INC-066 | missions | Stage flavour text names Digimon that are not in the squad (e.g. "Kuwagamon" → KUNEMON 2★, "Guardromon" → ANDROMON, "Piximon's Trial" → UNIMON). A `TOKOMON` filler appears in the Etemon arc. | `missions.ts` | low | from notes only |

## Resolved ambiguities from the test notes (verified in source)

- `startMission(id, star, seed)`: in `missions.test.ts`, `startMission("devimon", 1, 3)` and `(..., 1, 5)` pass **seeds** 3 and 5 (the notes guessed gold).
- `sellValue(cost, star)`: `sellValue(1, 2) = 1×3 − 1 = 2`.
- `XP_PER_ROUND = 2` and `XP_TO_NEXT[1] = XP_TO_NEXT[2] = 2`, so `start.test.ts` reaches level 2 then level 3 in two rounds.
- `skills.test.ts` "lane": it asserts `lane(58,1) > lane(6,1)` (wide vs normal lane), not "lane > 6".
- Digivolution "u0-3" no-op: `u0-3` is in the queue, but not at the head; `DIGIVOLUTION_DONE` only acknowledges the head.
- `pullHex(..., 8, 7, ...)`: 8 × 7 is the shared combat grid (`GRID_ROWS` × `BOARD_COLS`), not a per-player board.
