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

## Development workflow

This repo follows the spec-driven loop in `docs/WORKFLOW.md` (skills and slash
commands under `.claude/`, adapted from ricardowendell/agent-skills — see
`.claude/skills/NOTICE.md`). The loop and the command map live there; this file
does not repeat them.

### Stack

TypeScript, React 19, TanStack Start/Router, Vite, pixi.js v7 + gsap.
Linter: ESLint (`eslint.config.js`). Formatter: Prettier (`.prettierrc`). Tests:
Vitest (`vitest.config.ts`, `src/test/`). Hook manager: none yet.
Package manager: **unresolved** — `bun.lock` + `bunfig.toml` and
`package-lock.json` are both tracked (BL-001). Until it is decided, do not run an
install that rewrites either lockfile. The manifests own the versions.

### Where the rules live

- `docs/architecture.md` — architecture rules; the only normative owner. The
  "Game architecture" list below is its origin and must stay consistent with it.
- `docs/pipeline.md` — gates, release tier and merge policy.
- `docs/specs/` — `SPEC-NNNN-*.md`. Specs with `release: "baseline"` record
  behaviour that already existed when the workflow was adopted
  (reverse-engineered); their acceptance criteria carry the baseline
  requirement id and its status.
- `docs/backlog/` — `now-next-later.md` and `release-plan.md`.
- `docs/system/` — descriptions only (overview, known inconsistencies, test
  coverage).
- `docs/decisions/` — ADRs. None yet; candidate decisions wait in `docs/inbox/`.
- `docs/product/` and `docs/principles/` do not exist yet: existing product
  material (`roadmap.md`, `.lovable/north-star/`, `.lovable/plan/`) has to go
  through `/triage` first. Open question: who confirms vision, scope and voice?

### Commands this project has

From `package.json` (run with the package manager once BL-001 decides it):
`dev`, `build`, `build:dev`, `preview`, `lint` (eslint), `format` (prettier
--write), `test` (vitest run), `test:watch`. There is no `typecheck` script and no
docs-check yet. If a command is not listed here, do not invent one.

### What an agent may change

Only what the request names (harness default). Keep `src/game/` pure and
deterministic.

### Secrets and personal data

Never commit `.env` or keys. `.env` is not git-ignored yet (BL-003).

### Approval points

Human sign-off before a merge to `main` or a release (harness default). Commits on
`main` sync to Lovable (see the block above).

### Before reporting done

Run `lint` and `test` and report the exact commands and output. A red gate is not
"almost done"; a skipped check is named as skipped, never reported as a pass.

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
