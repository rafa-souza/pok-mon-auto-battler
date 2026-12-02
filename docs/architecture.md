# Architecture Rules

> **Prescriptive only.** Descriptions of the system live in `docs/system/`, which
> links here instead of restating these rules. These rules are normative — a
> violation is a bug, not a tradeoff.
>
> Every rule below was already stated in the repository's `AGENTS.md` ("Game
> architecture") before this file existed; nothing here is new policy. Known
> violations of these rules today are tracked in
> [system/known-inconsistencies.md](system/known-inconsistencies.md) and the
> backlog. Sections marked `<!-- Q: … -->` are undecided.

## Layering

- Game rules live in `src/game/` as pure, seeded-deterministic modules (rules,
  combat, state reducer). The UI in `src/components/game/` only dispatches
  actions. Why: online play will replay identical fights from a shared seed.
- `src/game/` never imports from `src/components/`, `src/routes/` or any
  browser API. <!-- Q: confirm — today missions.ts uses localStorage (INC-022). -->

## Responsibilities

- **Determinism:** never use `Math.random` in game logic; use `makeRng(seed)`.
  Why: determinism across clients.
- **Shared skill behaviour:** signature profiles in `moves.ts` and recipient
  selection in `skills.ts` are shared by combat and stats cards; replay events
  record recipients. Why: displayed skill behaviour and affected units must match
  the simulation.
- **Movement:** combat movement uses deterministic breadth-first search to
  reachable attack positions. Why: allies must not prevent sideways or backward
  detours when a route is open.
- **Digivolution:** merges enqueue ordered digivolution events in the reducer;
  the UI acknowledges each event after its presentation. Why: chained upgrades
  must show every evolution without delaying or changing game rules.
- **Presentation reads rules, never changes them:** field presentation lives in
  a dedicated Synergies component and reads existing rule tiers; portaled
  details escape the clipped game panels.
- **Inspection:** UnitCard wraps each Digimon with shared, portaled hover
  details; evolution previews stay local and dragging closes the popover.
- **Drag and drop:** owned field highlights are shared through Game; board drops
  resolve projected tile centres or occupied sprite locations, and all owned-unit
  drags use a transparent canvas preview. Why: the tilted presentation must not
  block reducer swaps or contaminate the drag image.
- **Sprites:** sprite presentation uses shared per-form sizes and all-frame alpha
  bounds inside fixed frames; never scale creatures by stars alone. Why:
  transparent GIF padding must not invert creature proportions or shift
  interaction targets.

## DRY

<!-- Q: Where do rule numbers live? Today the UI repeats rules.ts constants (INC-020, INC-021) and merge/placement logic exists in three places (INC-004, INC-005). Decide before BL-015/BL-018. -->

## Size Limits

<!-- Q: No limits are enforced today (ESLint has none of the harness's four limits). Decide with /setup-harness and /ratchet; the workflow default is function 60 lines, file 200 lines, 4 params, complexity 10 — not adopted yet. -->

## Naming

<!-- Q: Pokémon-era identifiers remain (PokeType, PokemonDef — INC-044). Decide the domain vocabulary before renaming (BL-029). -->

## Anti-Patterns

- `Math.random` inside `src/game/` (use `makeRng(seed)`).
- Game rules decided in components (the UI dispatches; it does not decide).
- Scaling a creature sprite by its star count alone.
