---
id: SPEC-0032
title: Combat replay, spell effects and impact hold
status: implemented
priority: P1
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0030]
blocks: []
tests:
  - src/test/impacts.test.ts
baseline:
  source: reverse-engineering
  requirements: [UI-002, UI-013, UI-014, UI-015, UI-016, UI-017, UI-023, UI-024]
  known_issues: [INC-019, INC-020, INC-025, INC-039, INC-040]
---

# SPEC-0032: Combat replay, spell effects and impact hold

## Purpose

Describes how a precomputed combat result is replayed on screen: the frame timer and result overlay (`Game.tsx`), `SpellLayer.tsx`, the Pixi + gsap effects engine (`spell-fx.ts`), and `impact-hold.tsx`, which delays displayed HP, shield and death until the visual impact. Combat itself is computed by the combat spec; effects never change outcomes.

## User Outcome

The player watches fights play out with attack and skill effects, and sees health drop only when hits visually land.

## Scope

- Frame timer and Victory/Defeat/Draw overlay
- Event-to-effect mapping
- Held damage and safety release
- Effects engine and lazy loading
- Reduced-motion behaviour
- Dead projectile component

## Non-Goals

- Combat simulation (combat spec)
- Digivolution cutscene
- Audio

## Flow

1. When `state.combat` changes, `frame` resets to 0 and a 100 ms interval advances it to the last frame.
2. `SpellLayer` plays `combat.events[min(frame, last)]`, de-duplicated by id.
3. Casts call `fx.play(...)` and show a skill label; other events call `fx.attack(...)`.
4. Each landed hit releases its impact key; ImpactHold shows HP = frame HP + held HP until then.
5. At the last frame an overlay shows the result and Continue dispatches `COMBAT_DONE`.

## Data

Constants: `COMBAT_FRAME_MS = 100`; struck flash 280 ms; skill labels max 7, removed after 800 ms; safety release 3200 ms; basic-attack melee lunge 0.16 s (35%), ranged projectile speed 1100; particle cap 3500; 10 element palettes, 17 run archetypes; melee = `baseStats range <= 1`. Displayed unit = `{hp: min(maxHp, frame hp + held hp), shield: frame shield + held shield, alive: alive || displayed hp > 0, struck}`; `epoch` increases when `combat` changes; Pixi.js v7 API (`new PIXI.Application`, `app.view`, `BLEND_MODES`) + gsap, loaded through dynamic `import("./spell-fx")`.

## UI Notes

Overlay: Victory (winner 0) / Defeat (1) / Draw (null) with a Continue button. Floating skill-name labels; attack lunges and projectiles; unit flashes when struck. `AttackProjectile.tsx` is not rendered anywhere.

## Acceptance Criteria

1. Combat replay resets `frame` to 0 when `state.combat` changes and a `setInterval(COMBAT_FRAME_MS = 100)` advances it, clamped at the last frame; at the end an overlay shows Victory (winner 0) / Defeat (1) / Draw (null) and a Continue button that dispatches `COMBAT_DONE`. [UI-002 · implemented · none]
2. Impact hold: displayed unit = `{hp: min(maxHp, frame hp + held hp), shield: frame shield + held shield, alive: alive || displayed hp > 0, struck}` with held = `heldDamage(combat, frame, landed)`; `release(key, uid, epoch)` adds the key to `landed` (stale epochs ignored) and flashes the unit as struck for 280 ms; `epoch` increases when `combat` changes. The `heldDamage` maths is tested; the provider is not. [UI-013 · implemented+tested (maths only) · impacts.test.ts]
3. SpellLayer plays `combat.events[min(frame, last)]` de-duplicated by id `index:eventIndex:kind:from:to`; Cast calls `fx.play(moveOf(defId, star).visual, ...)` plus a skill-name label (at most 7, each removed after 800 ms); other events with `to` call `fx.attack(visual, from, to, melee = baseStats range <= 1, settle)`; each landed hit releases its own impact key (per-uid FIFO). The melee rule is a copy of a game rule (INC-020). [UI-014 · implemented · none]
4. Held damage is never stuck: a 3200 ms safety timer releases every key of an event; before Pixi has loaded events are armed with the same fallback; with `prefers-reduced-motion`, a missing actor or a missing def, damage is released at once with no effect (INC-040). [UI-015 · implemented · none]
5. Effects engine uses Pixi.js v7 + gsap loaded lazily via dynamic `import("./spell-fx")`, with 10 element palettes, 17 run archetypes, a basic-attack melee lunge (0.16 s, 35%) or small ranged projectile (speed 1100), particle cap 3500, cosmetic randomness (`Math.random`, `performance.now`) and casters moved by gsap transforms; module-level mutable `report`/`castScale` can be overwritten by overlapping `play()` calls (INC-025). [UI-016 · implemented · none]
6. Effects never change outcomes; visual falloffs (0.7 slam, 0.8^i chain) only set particle intensity. [UI-017 · implemented · none]
7. `prefers-reduced-motion` turns off FX/evolution CSS animations and Pixi effects (SpellLayer); two separate reduced-motion CSS blocks exist (INC-039). [UI-023 · implemented · none]
8. `AttackProjectile` (14 SVG path shapes + bubble, 3 CSS variants) exists but is not rendered anywhere (no importer, INC-019). [UI-024 · dead · none]

## Open Questions

- IMP-UI-05: should Pixi effects stay lazy-loaded, and should reduced-motion users get any feedback beyond consistent HP?
- IMP-FLOW-02: should combat results keep waiting for Continue (online needs auto-advance)?
- INC-040: should timings (3200 ms, 800 ms, 280 ms) be shared constants synced with CSS?
- Should `AttackProjectile.tsx` be wired in or removed?
- INC-025: should `report`/`castScale` become per-call state?

## Prompt Notes

- Requirements: Replay is cosmetic; displayed HP never stuck or ahead of impact; reduced motion respected.
- Entities: `combat.events`, frame, `heldDamage`, `impactKey`, `landed`, epoch, `fx`.
- Approach: Frame-indexed event playback plus a context that holds damage until release.
- Structure: `Game.tsx`, `SpellLayer.tsx`, `spell-fx.ts`, `impact-hold.tsx`, `AttackProjectile.tsx`, `styles.css`.
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test. Cosmetic randomness is allowed only in presentation code and must not touch state.
- Safeguards: Every hit key must be released (safety timer); effects never mutate state.
- Tests: Missing: ImpactHold provider, SpellLayer timing contract and safety release (H10), frame timer, reduced-motion path.
