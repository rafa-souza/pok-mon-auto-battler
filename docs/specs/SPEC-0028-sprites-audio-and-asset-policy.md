---
id: SPEC-0028
title: Sprite, audio assets and asset policy
status: implemented
priority: P2
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0027]
blocks: [SPEC-0031]
tests:
  - src/test/sprites.test.ts
baseline:
  source: reverse-engineering
  requirements: [DATA-005, DATA-006, DATA-009, DATA-010, DATA-011, DATA-012, DATA-015]
  known_issues: [INC-028, INC-043, INC-048]
---

# SPEC-0028: Sprite, audio assets and asset policy

## Purpose

Records the static assets behind the roster: animated GIF sprites under `public/sprites/`, precomputed alpha bounds in `src/components/game/sprite-metrics.json`, the one audio file, and the legal/asset policy. URL helpers live in `src/game/data.ts`. Roster structure is SPEC-0027; rendering sizes are SPEC-0031.

## User Outcome

Every roster form has a sprite URL and measured bounds, and the project states what assets it may ship.

## Scope

- `spriteUrl` and path conventions
- Sprite folders and counts
- Sprite metrics file
- Audio asset
- Asset policy and outdated plan docs

## Non-Goals

- Sprite size math (SPEC-0031)
- Generating the metrics (the generator is not in the repo)
- Legal review of asset rights

## Flow

1. A form's sprite path comes from `PokemonDef.sprites[star - 1]`.
2. `spriteUrl(id, star = 1)` returns `/sprites/<path>` or `""` for an unknown id.
3. UI looks up `sprite-metrics.json` by path for geometry.
4. The digivolution cutscene plays `brave-heart.mp3` through its manifest JSON.

## Data

Sprite folders (count of GIFs): in-training 23, rookie 61, champion 109, ultimate 105, mega 100, `unobtainable` 21 (about 419 total); about 195 paths (65 x 3) are referenced by the roster, the rest are shipped unused. `sprite-metrics.json` entry: `{width, height, left, top, right, bottom}` of opaque pixels, about 195 entries. Audio: `src/assets/brave-heart.mp3.asset.json` -> `/__l5e/assets-v1/...` (~97 KB), used only by `Digivolution.tsx`.

## UI Notes

The player sees GIF sprites per form, and hears the Brave Heart theme in the digivolution cutscene.

## Acceptance Criteria

1. Stage naming is not uniform: cost-1 lines start at in-training forms, cost 2-3 at rookie, cost 4-5 at champion; folder names do not map strictly to star (INC-028). [DATA-005 · implemented (oddity) · none]
2. `spriteUrl(id, star = 1)` = `/sprites/<path>` or `""` for an unknown id; paths are case-sensitive (for example `champion/tyranomon.gif` is lowercase). [DATA-006 · implemented · none]
3. Sprite assets are animated GIFs under `public/sprites/<stage>/<Name>.gif` (in-training 23, rookie 61, champion 109, ultimate 105, mega 100, unobtainable 21, about 419 total); about 195 paths are referenced by the roster and the rest are unused. From notes only. [DATA-009 · implemented (from notes only) · none]
4. Precomputed opaque-pixel bounds `{width, height, left, top, right, bottom}` for each referenced sprite are stored in `sprite-metrics.json`; the generator script is not in the repo. [DATA-010 · implemented · sprites.test.ts (indirect)]
5. Asset policy (sprites README): official game sprites only, no fan-made sprites, credit AngelOfHope; the sprites are Bandai Namco property (fan/non-commercial use). Policy text only (INC-048). [DATA-011 · doc-only · none]
6. The Lovable plan (about 40 units over 5 cost tiers, sprites from PokeAPI) is outdated; replaced in practice by 65 Digimon lines with local GIFs (INC-043). [DATA-012 · doc-only (outdated) · none]
7. Audio: one Lovable-hosted asset, `brave-heart.mp3` (~97 KB), referenced through a manifest JSON and used only by the digivolution cutscene. [DATA-015 · implemented · none]

## Open Questions

- IMP-UI-03: should the metrics generator script be added to the repo?
- INC-028: should folder/star naming and the lower-case `tyranomon.gif` path be normalised?
- INC-048: may the sprites and the brave-heart theme be shipped publicly (robots allow-all)?
- DATA-009 counts are from notes only; are unused sprites intended for future lines?

## Prompt Notes

- Requirements: Every referenced path exists on disk (case-sensitive) and has metrics.
- Entities: Sprite path, `spriteUrl`, metrics entry, audio manifest.
- Approach: Static assets served from `public/`; metrics precomputed offline.
- Structure: `src/game/data.ts`, `public/sprites/`, `src/components/game/sprite-metrics.json`, `src/assets/brave-heart.mp3.asset.json`, `public/sprites/README.md`.
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test. Official sprites only.
- Safeguards: Do not add fan-made sprites; keep path case exact.
- Tests: Missing: every sprite path exists on disk with metrics (H9), `spriteUrl` for unknown id.
