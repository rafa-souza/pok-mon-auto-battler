<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Game architecture
- Game rules live in `src/game/` as pure, seeded-deterministic modules (rules, combat, state reducer); UI in `src/components/game/` only dispatches actions. Why: online play will replay identical fights from a shared seed.
- Never use Math.random in game logic; use `makeRng(seed)`. Why: determinism across clients.
- Signature profiles in moves.ts and recipient selection in skills.ts are shared by combat and stats cards; replay events record recipients. Why: displayed skill behavior and affected units must match the simulation.
- Combat movement uses deterministic breadth-first search to reachable attack positions. Why: allies must not prevent sideways or backward detours when a route is open.
- Merges enqueue ordered digivolution events in the reducer; the UI acknowledges each event after its presentation. Why: chained upgrades must show every evolution without delaying or changing game rules.
- Field presentation lives in a dedicated Synergies component and reads existing rule tiers without changing them; portaled details escape the clipped game panels.
- UnitCard wraps each Digimon with shared, portaled hover details; evolution previews stay local and dragging closes the popover. Why: shop, bench, and tilted board share one compact inspection experience without blocking purchases or drops.
- Owned field highlights are shared through Game; board drops resolve projected tile centers or occupied sprite locations, and all owned-unit drags use a transparent canvas preview. Why: tilted presentation must not block reducer swaps or contaminate the drag image.
- Sprite presentation uses shared per-form sizes and all-frame alpha bounds inside fixed frames; never scale creatures by stars alone. Why: transparent GIF padding must not invert creature proportions or shift interaction targets.
- Account state is provided once at the root; public game routes remain playable without login, and profile reads/writes use the generated browser client with owner-only RLS. Why: account management must not gate guest play or expose other players' data.
- Normal matchmaking is formed by authenticated database functions and member-only match reads; the lobby shares match identity and seed, while board snapshots remain the separate online-sync milestone. Why: match formation must be atomic without presenting local boards as synchronized opponent state.
