# Architecture

A global map of the codebase as it existed when the workflow was adopted (reverse-engineered on 2026-12-02; requirement ids such as ECON-003 are traced in [../specs/README.md](../specs/README.md)). The product is "Digi Tactics", a single-player TFT-style Digimon auto-battler (standard mode against 7 bots, plus 3 story missions). Online multiplayer is planned ([../backlog/release-plan.md](../backlog/release-plan.md), BL-025..BL-027).

Stack: TypeScript (strict), React 19, TanStack Start/Router (SSR, Lovable template), Vite 8 via `@lovable.dev/vite-tanstack-config`, Tailwind 4, shadcn/ui (Radix), pixi.js v7 + gsap for effects, Vitest 4 + jsdom.

## 1. Layers and responsibilities

| Layer | Location | Responsibility | Purity |
|---|---|---|---|
| App shell & routing | `src/router.tsx`, `src/routeTree.gen.ts`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/start.ts`, `src/server.ts` | HTML shell, head/meta/fonts, single route `/` → `Game`, SSR entry, error middleware and 500 page, CSRF for server functions | framework |
| Lib | `src/lib/` (`error-capture`, `error-page`, `lovable-error-reporting`, `utils`) | Error observability and reporting; `cn()` class helper | side effects at import (`error-capture`) |
| Hooks | `src/hooks/use-mobile.tsx` | `useIsMobile` (only used by the unused sidebar) | — |
| **Game core** | `src/game/` | Rules, data, economy, shop/pool, merge, synergies, combat simulation, skills, pathfinding, bots, missions, the reducer | pure and seeded, **except** `missions.ts` `localStorage` I/O |
| Presentation | `src/components/game/` | Game screens, board, panels, drag/drop, hover cards, replay driver, impact hold, Pixi/gsap VFX, sprite sizing | React/DOM; cosmetic randomness |
| UI kit | `src/components/ui/` | Vendored shadcn kit (46 files); only button, dialog, hover-card are used | — |
| Styles | `src/styles.css` | Tailwind 4 tokens, dark theme, board/unit/FX/evolution CSS | — |
| Assets | `public/sprites/<stage>/*.gif` (~419), `src/components/game/sprite-metrics.json`, `src/assets/brave-heart.mp3.asset.json` (Lovable-hosted) | Sprites, precomputed alpha bounds, cutscene music | static |
| Tests | `src/test/*.test.ts(x)` (13 files, ~57 cases) | Executable spec of rules, combat, skills, missions, bots, routing, sprite sizing | — |
| Docs | `AGENTS.md`, `README.md`, `roadmap.md`, `.lovable/plan/*`, `.lovable/north-star/*`, `src/routes/README.md`, `public/sprites/README.md` | Agent rules, roadmap, original (Pokémon) plan, north star | — |

## 2. Module dependency graph

File level for `src/game` and `src/components/game`, folder level elsewhere (built from the import lists in the notes; dashed = type-only or dynamic import). Red edges break the intended layering (AGENTS.md R1: core is pure; the UI only dispatches).

```mermaid
graph LR
  subgraph shell["App shell"]
    routes_index["routes/index.tsx"]
    routes_root["routes/__root.tsx"]
    router["router.tsx"]
    routeTree["routeTree.gen.ts"]
    server["server.ts"]
    start["start.ts"]
  end
  lib["src/lib/*"]
  hooks["src/hooks/use-mobile"]
  uikit["src/components/ui/* (shadcn)"]
  styles["styles.css"]
  assets["src/assets/brave-heart.mp3.asset.json"]
  sprites[("public/sprites/*.gif")]
  storage[("window.localStorage")]

  subgraph core["src/game (pure core)"]
    state["state.ts (reducer)"]
    bots["bots.ts"]
    combat["combat.ts"]
    missions["missions.ts"]
    rules["rules.ts"]
    data["data.ts"]
    roles["roles.ts"]
    moves["moves.ts"]
    spellroster["spell-roster.ts"]
    skills["skills.ts"]
    pathfinding["pathfinding.ts"]
    rng["rng.ts"]
  end

  subgraph ui["src/components/game (presentation)"]
    Game["Game.tsx"]
    Board["Board.tsx"]
    Panels["Panels.tsx"]
    Synergies["Synergies.tsx"]
    UnitCard["UnitCard.tsx"]
    Digivolution["Digivolution.tsx"]
    SpellLayer["SpellLayer.tsx"]
    spellfx["spell-fx.ts (pixi+gsap)"]
    impacthold["impact-hold.tsx"]
    drag["drag.ts"]
    bits["bits.tsx"]
    sizing["sprite-sizing.ts"]
    metrics["sprite-metrics.json"]
    AttackProjectile["AttackProjectile.tsx (dead)"]
  end

  %% shell
  routeTree --> routes_root
  routeTree --> routes_index
  router --> routeTree
  routes_index --> Game
  routes_root --> lib
  routes_root --> styles
  server --> lib
  start --> lib
  uikit --> lib
  uikit --> hooks

  %% core
  state --> bots
  state --> combat
  state --> missions
  state --> rng
  state --> rules
  bots -.-> combat
  bots --> data
  bots -.-> rng
  bots --> rules
  combat --> data
  combat --> rules
  combat --> rng
  combat --> moves
  combat --> skills
  combat --> pathfinding
  missions --> data
  missions -.-> combat
  missions --> rules
  rules --> data
  rules -.-> rng
  data --> roles
  moves --> spellroster
  skills -.-> moves

  %% presentation -> core
  Game --> state
  Game --> combat
  Game --> missions
  Game -.-> data
  Board --> data
  Board --> combat
  Board --> missions
  Board --> rules
  Board -.-> state
  Panels --> data
  Panels --> missions
  Panels --> rules
  Panels -.-> state
  Synergies --> data
  Synergies --> rules
  Synergies -.-> state
  UnitCard --> data
  UnitCard --> roles
  UnitCard --> rules
  UnitCard --> moves
  Digivolution --> data
  Digivolution -.-> state
  SpellLayer --> data
  SpellLayer --> combat
  SpellLayer --> moves
  spellfx -.-> spellroster
  spellfx -.-> moves
  impacthold --> combat
  drag -.-> state
  bits --> data
  sizing --> data
  AttackProjectile -.-> moves

  %% presentation internal
  Game --> Board
  Game --> Panels
  Game --> impacthold
  Game --> bits
  Game --> Digivolution
  Board --> bits
  Board --> sizing
  Board --> drag
  Board --> UnitCard
  Board --> SpellLayer
  Board --> impacthold
  Panels --> Board
  Panels --> bits
  Panels --> UnitCard
  Panels --> drag
  Panels --> Synergies
  SpellLayer --> impacthold
  SpellLayer -.-> spellfx
  drag --> sizing
  bits --> sizing
  sizing --> metrics
  UnitCard --> bits
  Digivolution --> bits
  Digivolution --> assets
  Game --> uikit
  Panels --> uikit
  Synergies --> uikit
  UnitCard --> uikit
  Digivolution --> uikit
  bits -. "url" .-> sprites

  %% layering violations
  missions -- "localStorage I/O in core" --> storage
  Game -- "Date.now seeds; recordClear effect" --> storage

  linkStyle 95,96 stroke:#d33,stroke-width:2px
```

### Layering assessment

| # | Finding | Kind | Ref |
|---|---|---|---|
| L1 | **The core never imports UI/React.** No arrow goes from `src/game` to `components`, `lib` or React. | ✅ intended | — |
| L2 | `missions.ts` (core) reads/writes `localStorage`. | ❌ violation: I/O in the core | INC-022 |
| L3 | `Game.tsx` creates seeds with `Date.now()` and triggers persistence (`recordClear`) in an effect. | ❌ violation: input and side effect in the UI | INC-023, INC-024 |
| L4 | Rule copies in the UI: Panels (level 9, `[3,5,7]`, interest cap text), UnitCard (`3**(n-s)` copies), SpellLayer (melee = range ≤ 1), Opponents (HP as %). | ❌ violation: rules held in the UI | INC-020, INC-021 |
| L5 | `Panels.tsx` imports `readLoc`/`readShop` from `Board.tsx` (a helper exported from a component file). | ⚠ coupling | — |
| L6 | `drag.ts` finds `[data-sprite-frame]` through a global DOM query (implicit coupling with Board). | ⚠ coupling | INC-008 |
| L7 | `spell-fx.ts` uses `Math.random`/`performance.now`. It is cosmetic only and never feeds back into state. | ✅ allowed (presentation) | — |
| L8 | `Board.tsx` calls `missionBoard` (a core function) to render ghosts. It reads the core and does not duplicate it. | ✅ allowed | — |

## 3. Runtime flows

### 3.1 App boot → Game screen
1. The request hits `src/server.ts` `fetch`. It lazily imports the TanStack Start server entry (after `lib/error-capture` has patched `console.error`).
2. `start.ts` request middleware runs: `errorMiddleware` (HTML 500 on non-HTTP errors), then `csrfMiddleware` (server functions only).
3. `getRouter()` builds a router with a fresh `QueryClient`; the route tree has a single `/` route.
4. `__root.tsx` renders the shell (`<html lang="en">`, head meta, Google Fonts, `styles.css?url`), `QueryClientProvider`, `<Outlet/>`.
5. `routes/index.tsx` renders `<Game/>` (also server-side).
6. `Game` runs `useReducer(reducer, undefined, initialState)` → phase `title`, and `clears = readClears()` (SSR-safe).
7. If `server.ts` sees an h3-swallowed 5xx JSON response, it is replaced with `renderErrorPage()`.

### 3.2 A standard round

```mermaid
sequenceDiagram
  actor P as Player
  participant G as Game.tsx
  participant R as reducer (state.ts)
  participant S as simulate (combat.ts)
  participant B as bots.ts
  participant L as SpellLayer/ImpactHold
  P->>G: New game
  G->>R: NEW_GAME{seed: Date.now()>>>0}
  R->>B: 7× shopBot(makeBot, pool, rng, round 1)
  R-->>G: planning, shop=rollShop(1)
  loop planning
    P->>G: drag/click (BUY, MOVE, SELL, REROLL, BUY_XP, TOGGLE_LOCK)
    G->>R: action
    R-->>G: new state (+digivolutions queued on merge)
  end
  P->>G: Fight
  G->>R: FIGHT
  R->>R: pick living bot (rng.int)
  R->>S: simulate(board, bot.board, rng.seed())
  S-->>R: CombatResult{frames, events, winner, survivors}
  R-->>G: phase combat
  loop every 100 ms until last frame
    G->>L: frame++
    L->>L: play events → fx; release impacts → HP bars drop
  end
  P->>G: Continue
  G->>R: COMBAT_DONE
  R->>R: player HP loss, opponent HP loss, bot-vs-bot simulate, releases
  R->>B: incomeAndXp + shopBot (round+1)
  R-->>G: planning (or over), income, XP, new/locked shop
```

Numbered steps of `COMBAT_DONE` (standard): (1) `won = winner === 0`, `stageDmg = 1 + floor(round/3)`; (2) player HP −= 0 / `stageDmg` (draw) / `stageDmg + Σ survivor stars`; (3) on a win the opponent bot loses `max(2, stageDmg + board.length)`; opponent streak updated; (4) other living bots paired in index order and simulated (seed `rng.int(0x7fffffff)`); losers lose HP; streaks updated; (5) an unlocked player shop goes back to the pool; (6) dead bots release copies and are cleared; (7) living bots get income/XP and shop for round + 1; (8) player streak, income, XP +2; (9) shop kept if locked, else `rollShop(newLevel)`; (10) `round + 1`; `over` if hp ≤ 0 or no living bots.

### 3.3 Merge → digivolution queue → UI acknowledge
1. `BUY` adds a 1★ unit (or temporarily past the end of a full bench when it completes a merge).
2. `mergeUnits` loops: find any group of 3 of the same defId and star (< 3) → keep the board unit or the first unit → star + 1 → push `{id: uid-toStar, defId, fromStar, toStar}`.
3. The reducer returns the merged state at once (rules never wait).
4. `Game` renders `<Digivolution evolution={digivolutions[0]}>` (music, old→new sprite, flash, names).
5. After 3200 ms, skip, Esc or overlay click → `DIGIVOLUTION_DONE{id}` → the reducer drops the head only if the id matches.
6. The next queued event (if any) is shown; chained merges (1→2, 1→2, 1→2, 2→3) are played one after another.

```mermaid
sequenceDiagram
  participant G as Game.tsx
  participant R as reducer
  participant D as Digivolution.tsx
  G->>R: BUY{index}
  R->>R: mergeUnits (loop) → digivolutions=[e1,e2,...]
  R-->>G: state
  G->>D: evolution = digivolutions[0]
  D-->>G: onComplete(e1.id) (timer 3.2s / skip / close)
  G->>R: DIGIVOLUTION_DONE{e1.id}
  R-->>G: digivolutions=[e2,...]
```

### 3.4 Bot turns (inside the reducer)
1. `newGame`: 7 bots (`makeBot`) each run `shopBot(..., round 1)` in order, sharing the reducer rng.
2. `shopBot(bot, pool, rng, round)`: buy XP toward `desiredLevel(round, skill)` (respecting `canSpend`) → compute `maxRolls` → for each roll: `rollShop(level)`, then greedy `buyFromShop` (offer value, worth threshold, sell weakest if roster full, `mergeList`, `pack`), `returnUnsold`, reroll for 2 gold unless it is the last roll or gold < 3 → final `pack` (starters by synergy/star/cost/role, placement by range).
3. `COMBAT_DONE`: bot fights and HP, eliminated bots release copies, survivors run `incomeAndXp` then `shopBot(round + 1)`.

### 3.5 Missions / progression
1. Title → `OPEN_MISSIONS` → mission cards (unlocked stars from `readClears()` + `starUnlocked`).
2. `START_MISSION{id, star, seed}` → planning, hp 100/70/50, gold 5, stage 0.
3. Planning shows the next squad as ghosts (`missionBoard(id, stage, star)`).
4. `FIGHT` → `simulate(board, missionBoard(...), state.seed)`.
5. `COMBAT_DONE` → `finishMission`: on a win, stage + 1 (or `over` + `missionCleared` after the last stage); on a loss, HP −= `ceil((2 + floor(stage/2) + survivor stars) × starMult)` and the same stage is retried (hp ≤ 0 → `over`); economy tick as in standard mode.
6. `Game` effect: on `over && missionCleared` → `recordClear(id, star)` → `localStorage` → the next star unlocks.

## 4. Core data model

| Type | Fields | Defined in |
|---|---|---|
| `GameState` | `phase` (title\|missions\|planning\|combat\|over), `mode` (standard\|mission), `missionId`, `missionStar` (1\|2\|3), `missionStage`, `missionCleared`, `round`, `seed`, `pool: Record<defId, copies>`, `shop: (defId\|null)[5]`, `locked`, `gold`, `level`, `xp`, `hp`, `streak` (+wins/−losses), `bench: (UnitInst\|null)[9]`, `board: Placed[]`, `bots: Bot[]`, `opponent: number\|null`, `combat: CombatResult\|null`, `log: string\|null`, `nextUid`, `digivolutions: Digivolution[]` | `state.ts` |
| `UnitInst` | `uid` (player `p<n>`), `defId`, `star: 1\|2\|3` | `rules.ts` |
| `Placed` | `UnitInst` + `row`, `col` (local half, row 0 = front) | `combat.ts` |
| `Loc` | `{zone:"bench", i}` \| `{zone:"board", row, col}` | `state.ts` |
| `Digivolution` | `id` (`uid-toStar`), `defId`, `fromStar: 1\|2`, `toStar: 2\|3` | `state.ts` |
| `Bot` | `name, hp, skill, gold, level, xp, streak, bench[9], board: Placed[], nextUid` | `bots.ts` |
| `Action` | 13 variants (see FLOW-002) | `state.ts` |
| `PokemonDef` | `id, name, names[3], sprites[3], cost 1..5, types: PokeType[]` | `data.ts` |
| `PokeType` | roar, deep, jungle, wind, nightmare, metal, virus, nature | `data.ts` |
| Base stats | `maxHp, atk, def, as, range, maxMana, power, ability (strike\|blast\|heal\|shield)` | `data.ts` |
| `RoleProfile` | `range, hp, atk, as, def, mana, power` × role (8) × pace (3) | `roles.ts` |
| `Move` | `name, fx, element, pattern (17), radius, targets, multiplier, splash, duration, dot, heal, shield, healOnHit, decay, lane, spread, visual: SpellVisual` | `moves.ts` |
| `SpellSpec` | `[name, element, delivery, overrides?]` ×3 per line | `spell-roster.ts` |
| `CombatResult` | `units: {uid, defId, star, side}[]`, `frames: FrameUnit[][]`, `events: CombatEvent[][]`, `winner: 0\|1\|null`, `survivors: {uid, star}[]` | `combat.ts` |
| `FrameUnit` | `uid, row, col (grid), hp, maxHp, mana, maxMana, shield, alive, stunned?, poisoned?` | `combat.ts` |
| `CombatEvent` | `kind (attack\|cast), from, to, ability, ally? (never set), targets?, pattern?, impacts?: HitImpact[]` | `combat.ts` |
| `HitImpact` | `uid, hp, shield` (amount lost) | `combat.ts` |
| `MissionDef` | `id, title, boss, text, bossPiece, reinforcements, stages: {title, text, units: Piece[]}[]` | `missions.ts` |
| Persisted | `localStorage["digi-tactics-mission-clears"] = Record<MissionId, 0..3>` | `missions.ts` |

## 5. Determinism model

| Aspect | Status |
|---|---|
| RNG | `makeRng(seed)` = mulberry32 (32-bit state, `+0x6d2b79f5`); `next()` in [0,1), `int(n)`, `seed()` = the current advanced state. |
| Reducer | Each random action does `makeRng(state.seed)` → draws → stores `rng.seed()`. Same initial seed + same action sequence ⇒ same states (no test asserts this end-to-end). |
| Random actions | `NEW_GAME` (bots' round-1 shopping, then the player's shop), `START_MISSION` (shop), `REROLL` (shop), `FIGHT` (opponent pick + combat seed), `COMBAT_DONE` (bot-vs-bot seeds, bot shopping, player shop). |
| Simulation | `simulate(home, away, seed)` is fully deterministic: units processed in uid order, the rng is used only for attack variance, ties broken by uid/row/col. Tested (CMB-001). |
| Where determinism holds | All of `src/game` except storage: no `Math.random`/`Date.now` (verified by grep). |
| Where it breaks or is fragile | (a) Seed entropy `Date.now()` in `Game.tsx` (outside the core, by design). (b) `skills.ts` breaks ties with `localeCompare` (locale-dependent; INC-003) while combat uses `<`. (c) Floating-point arithmetic (`Math.atan2`, `Math.sqrt(3)/2`, `**`) can differ across JS engines in principle; not observed. (d) Mission `FIGHT` reuses `state.seed` without advancing it (INC-016). (e) Presentation (`spell-fx.ts`) uses `Math.random`/`performance.now` and real timers. This is cosmetic, but impact release timing is non-deterministic (bounded by the 3.2 s safety). (f) The pool object is mutated in place inside `rollShop`/`shopBot`; purity depends on the reducer copying first (INC-034). |
| Replay | A `CombatResult` is self-contained (frames + events + recipients + impacts), so the UI can replay it without running the simulation again. Online replay needs both boards + seed only (planned, ONL-004). |
