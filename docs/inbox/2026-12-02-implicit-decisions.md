---
status: unprocessed
processed_at:
---

## 00:00

> Source: reverse-engineering pass of 2026-12-02 (branch `tmp/reverse-engineering-specs`). These are decisions the code embodies that nobody has recorded. They are inbox material on purpose: `/triage` should route each one to `docs/decisions/` (via `/log-decision`, once the team confirms it), to a spec, or to the backlog. No ADR has been written yet.

### Architecture & determinism

| ID | Decision as observed | Evidence | Written? | Open question |
|---|---|---|---|---|
| IMP-ARCH-01 | The whole game state is one pure reducer (`GameState` + `Action`). The rng is rebuilt from `state.seed` on every action, and the advanced rng state is stored back. | `state.ts`, `rng.ts` | AGENTS.md R1/R2 (partially: "seeded-deterministic") | Should the reducer be the single entry point for a harness (action log + seed = full replay)? |
| IMP-ARCH-02 | The seed entropy comes from `Date.now() >>> 0` in the UI. | `Game.tsx` | nowhere | Who owns seed creation online (host? server)? Should tests and the harness inject seeds through a seam? |
| IMP-ARCH-03 | `rng.seed()` returns the *advanced* state, not the original seed (used as a save point). | `rng.ts` | code comment (partial) | Keep this semantics, or store the original seed plus a draw count for replay? |
| IMP-ARCH-04 | One shared rng stream per action feeds bot shopping, bot-vs-bot fight seeds and the player's shop, so any change in bot behaviour changes the player's shops. | `state.ts` `newGame`, `COMBAT_DONE` | nowhere | Split the streams (player/bots/combat) so balance changes don't reshuffle shops? |
| IMP-ARCH-05 | Combat is precomputed in full at `FIGHT`; the UI only replays it; display timing is fully decoupled from the simulation (impact hold). | `combat.ts`, `impact-hold.tsx`, `SpellLayer.tsx` | AGENTS.md R3/R5 (implied) | Is a "headless" mode (skip the replay) acceptable for the harness and for fast-forward? |
| IMP-ARCH-06 | Mission-clear persistence lives in `src/game/missions.ts` (`localStorage`) and is triggered from the UI. | `missions.ts`, `Game.tsx` | nowhere | Move persistence behind a storage port outside the core? |
| IMP-ARCH-07 | The whole app is a single SSR route; phases are in-component state, not URLs. | `routes/index.tsx`, `Game.tsx` | nowhere | Will online rooms need routes (`/room/$code`)? Should SSR stay on for a canvas game? |
| IMP-ARCH-08 | Rendering uses DOM + CSS 3D tilt for units and a lazily loaded Pixi v7 canvas for effects (not R3F). | `Board.tsx`, `spell-fx.ts`, `package.json` | nowhere (the plan says R3F) | Confirm Pixi (and pin v7, since the code breaks on v8). |

### Economy & shop

| ID | Decision as observed | Evidence | Written? | Open question |
|---|---|---|---|---|
| IMP-ECON-01 | The economy copies TFT: base 5, interest +1/10 g (cap 5), streak +1/+2/+3 at 3/5/7, reroll 2, XP 4 g/4 xp, +2 XP per round, 5-slot shop, level 9 cap, 2★/3★ sell = copies×cost − 1. | `rules.ts` | plan (partly) | Are these final, or placeholders to tune? |
| IMP-ECON-02 | No gold bonus for winning a round. | `state.ts` | nowhere | Intentional deviation from TFT? |
| IMP-ECON-03 | A draw counts as a loss for streaks (player and bots). | `state.ts` `nextStreak` | nowhere | Should draws break or keep streaks? |
| IMP-ECON-04 | A locked shop stays locked across rounds; bought slots stay empty; reroll unlocks. | `state.ts` | nowhere (UI says "for next round") | Auto-unlock after one round, like TFT? |
| IMP-ECON-05 | Buying is allowed during the combat replay; rerolling, buying XP and locking are allowed in any phase. | `state.ts` | nowhere | Which actions should be legal per phase? (Needed for a harness action validator.) |
| IMP-ECON-06 | Income uses the gold *before* income and the streak *after* the fight. | `state.ts` | nowhere | Confirm the order and fix the UI preview (INC-009). |
| IMP-ECON-07 | Shop odds, pool sizes (30/25/18/10/9) and XP curve (2,2,6,10,20,36,56,80) are hand-balanced. | `rules.ts` | nowhere | Where should the balance tables live (a data file?) so a harness can sweep them? |
| IMP-ECON-08 | Bots shop before the player's shop is rolled, and they see the player's returned shop units. | `state.ts` | nowhere | Fair? Online, who draws first from a shared pool? |

### Board & merge

| ID | Decision as observed | Evidence | Written? | Open question |
|---|---|---|---|---|
| IMP-BOARD-01 | Team size = player level; swaps bypass capacity. | `state.ts`; `swaps.test.ts` | plan ("levels raise team size") | — (confirm) |
| IMP-BOARD-02 | A bench-full buy is allowed if it completes a merge (≥ 2 one-star copies owned anywhere). | `state.ts` | nowhere | Should 2★ pairs count (two 2★ + buying a 1★ never completes)? |
| IMP-MERGE-01 | Merges happen only on BUY; the board unit survives; otherwise the earliest bench unit. | `state.ts`; `digivolution.test.ts` | AGENTS.md R5 (events only) | Should MOVE/level-up also trigger merges (e.g. units bought while ineligible)? |
| IMP-MERGE-02 | Star = evolution form; 3 forms per line; a merge is a "digivolution" with one hard-coded theme song. | `data.ts`, `Digivolution.tsx` | roadmap (digivolution item) | Music licensing; allow mute? |
| IMP-MERGE-03 | Digivolution event id = `<keptUid>-<toStar>`; acknowledgement is head-only. | `state.ts` | AGENTS.md R5 (ordering only) | Can ids collide (the same uid reaching the same star twice is impossible today)? |

### Combat

| ID | Decision as observed | Evidence | Written? | Open question |
|---|---|---|---|---|
| IMP-CMB-01 | Targeting is always the nearest enemy (uid tie-break); no aggro/taunt/assassin jump. | `combat.ts` | nowhere | Do roles (assassin, guard) need targeting rules? |
| IMP-CMB-02 | A cast fires as soon as mana is full, **regardless of range**. | `combat.ts` | nowhere | Intended (spells reach anywhere) or a bug? |
| IMP-CMB-03 | All units move at the same speed (0.7 s per hex); the path is recomputed every step. | `combat.ts`, `pathfinding.ts` | AGENTS.md R4 (BFS only) | Per-role move speed? |
| IMP-CMB-04 | TFT-style armor `100/(100+def)` applies to all damage including poison; shields absorb poison; poison feeds mana. | `combat.ts` | nowhere | Should DoT bypass armor/shield? Should DoT give mana? |
| IMP-CMB-05 | Balance numbers are hard-coded: +10 mana per attack, mana from damage `min(8, 0.04×dmg)`, ±10% variance, initial cd 0.3, 40 s timeout. | `combat.ts` | nowhere | Move them to a constants table? |
| IMP-CMB-06 | Timeout gives a draw; a draw costs the base stage damage only. | `combat.ts`, `state.ts` | nowhere | TFT-like overtime instead? |
| IMP-CMB-07 | Stun/slow were planned (fields exist) but are never applied. | `combat.ts` | nowhere | Implement (as move effects) or remove? |
| IMP-CMB-08 | Shields never decay and stack across aura casts. | `combat.ts` | nowhere | Cap or decay? |
| IMP-CMB-09 | Player-loss damage = stage + survivor stars; bot damage on a player win = stage + units fielded (min 2). | `state.ts` | nowhere | Unify the formulas? |

### Skills

| ID | Decision as observed | Evidence | Written? | Open question |
|---|---|---|---|---|
| IMP-SKL-01 | One delivery pattern per line; star scales reach (1/2/3 hex, 2/3/5 targets) and visuals. | `moves.ts`; `skills.test.ts` | code comment ("final form decides the delivery") | — |
| IMP-SKL-02 | Single-target patterns hit harder (1.55/1.7) to offset AoE. | `moves.ts` | nowhere | Confirm the multiplier table. |
| IMP-SKL-03 | Cloud and rift always apply a DoT (0.15) whatever the element; other patterns only when the element is poison. | `moves.ts` | nowhere | Intended? |
| IMP-SKL-04 | No skills target allies; "support/Mender" lines use self-aura. | `skills.ts`, `roles.ts` | nowhere | Ally heals planned? |
| IMP-SKL-05 | Spell data = anime move names; visual params tuned in an external "spell lab" (pixel units). | `spell-roster.ts`, `moves.ts` | code comment | Is the spell lab a tool that should come back into the repo? |

### Synergies & roles

| ID | Decision as observed | Evidence | Written? | Open question |
|---|---|---|---|---|
| IMP-SYN-01 | Synergies count distinct lines on the board only (bench excluded). | `rules.ts` | code comment ("like TFT") | — |
| IMP-SYN-02 | Nightmare needs 3/6/9 because its bonus is large (+25/60/110% power). | `rules.ts` | nowhere | Confirm. |
| IMP-SYN-03 | "Fields" is the player-facing name for types (8 fields: Dragon's Roar, Deep Savers, Jungle Troopers, Wind Guardians, Nightmare Soldiers, Metal Empire, Virus Busters, Nature Spirits). The origin of the list is not documented. | `data.ts`, `Synergies.tsx` | nowhere | Where does the field list come from, and is it final? |
| IMP-ROLE-01 | Role decides range and ability; pace tunes tempo; roles were assigned by lore by hand. | `roles.ts` | code comment | Should roles have mechanical effects beyond stats? |
| IMP-ROLE-02 | Shop roles were removed from the UI. | `roadmap.md` | roadmap | Why? Should roles come back as a synergy? |

### Bots

| ID | Decision as observed | Evidence | Written? | Open question |
|---|---|---|---|---|
| IMP-BOT-01 | Bots play fair (same economy and pool); difficulty comes from `skill` only. | `bots.ts` | code comment ("not a free curve") | Difficulty settings for players? |
| IMP-BOT-02 | 7 bots named after the Adventure DigiDestined with fixed skills (0.35–0.86). | `state.ts` | nowhere | — |
| IMP-BOT-03 | Bots save for interest after round 3 and level by a fixed round curve. | `bots.ts` | nowhere | — |
| IMP-BOT-04 | Bots value pairs/merges far above synergy (120/90 vs 46). | `bots.ts` | nowhere | Balance target? |
| IMP-BOT-05 | Background bot-vs-bot fights keep the 8-player lobby fiction; the odd bot out sits idle. | `state.ts` | nowhere | Rotate the bye? |
| IMP-BOT-06 | The opponent is drawn uniformly at random each round (repeats allowed). | `state.ts` | nowhere | TFT-like pairing rules (avoid repeats)? Online pairing rules? |

### Missions

| ID | Decision as observed | Evidence | Written? | Open question |
|---|---|---|---|---|
| IMP-MSN-01 | Missions reuse the full TFT economy between stages; there are no bots. | `state.ts` | nowhere | — |
| IMP-MSN-02 | Losing a stage costs HP and repeats it; difficulty star changes enemy evolutions, reinforcements, player HP (100/70/50) and the damage multiplier (1/1.35/1.65). | `missions.ts`, `state.ts` | nowhere | — |
| IMP-MSN-03 | The difficulty floor is a "modest team" of costs 1–3 that wins ≥ 33% of seeds. | `missions.test.ts` | test only | Is 33% the right floor? Add a ceiling? |
| IMP-MSN-04 | Only the highest cleared star is stored (no per-run history). | `missions.ts` | nowhere | — |

### Presentation

| ID | Decision as observed | Evidence | Written? | Open question |
|---|---|---|---|---|
| IMP-UI-01 | Forgiving nearest-cell drop (elliptical distance ≤ 2.25) because of the tilt. | `Board.tsx` | AGENTS.md R8 | — |
| IMP-UI-02 | Sell = drag onto the shop panel (no sell button except in the hover card). | `Panels.tsx`, `UnitCard.tsx` | nowhere | — |
| IMP-UI-03 | Sprite metrics are precomputed offline; the generator is not in the repo. | `sprite-metrics.json` | AGENTS.md R9 (rule, not tool) | Add the generator script? |
| IMP-UI-04 | Bigger stage = bigger sprite, with hand-tuned overrides; never scaled by stars alone. | `sprite-sizing.ts` | AGENTS.md R9 | — |
| IMP-UI-05 | Pixi effects are lazy-loaded to keep the initial bundle small; reduced-motion users get no effects but consistent HP. | `SpellLayer.tsx` | nowhere | — |
| IMP-UI-06 | Dark-only theme; English only; Google Fonts at runtime. | `styles.css`, `__root.tsx` | nowhere | i18n (the user base may be PT-BR)? |
| IMP-FLOW-01 | The game always starts at a title screen; a run cannot be resumed after a reload (no save). | `Game.tsx`, `state.ts` | nowhere | Persist runs? |
| IMP-FLOW-02 | Combat results are applied only when the player presses Continue. | `Game.tsx` | nowhere | Online needs auto-advance on a timer. |

### Tooling & platform

| ID | Decision as observed | Evidence | Written? | Open question |
|---|---|---|---|---|
| IMP-TOOL-01 | Lovable template constraints (do not add Vite plugins, exact pins, Cloudflare/nitro target, bun with a 24 h release-age guard). | `vite.config.ts`, `bunfig.toml`, `package.json` | code comments | Is Cloudflare the intended host? Drop `package-lock.json`? |
| IMP-TOOL-02 | Tests live in `src/test/` (not colocated), Vitest + jsdom, desktop media queries. | `vitest.config.ts`, `setup.ts` | nowhere | Where should harness tests live? |
| IMP-TOOL-03 | The full shadcn kit is kept although unused. | `components/ui` | nowhere | Prune? |
| IMP-TOOL-04 | Non-commercial fan project (official sprites only, Bandai property). | `public/sprites/README.md`, title disclaimer | sprites README | Hosting and licensing policy? |
