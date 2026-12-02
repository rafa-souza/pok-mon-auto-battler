---
id: SPEC-0033
title: Visual theme and UI kit usage
status: implemented
priority: P2
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: []
blocks: []
tests: []
baseline:
  source: reverse-engineering
  requirements: [UI-022, UI-025]
  known_issues: [INC-038, INC-039]
---

# SPEC-0033: Visual theme and UI kit usage

## Purpose

Records the visual theme of the game (dark-only palette, fonts, colour maps in `src/styles.css`, `bits.tsx`) and which parts of the vendored shadcn kit the game actually uses. The kit itself and Tailwind setup are in SPEC-0036.

## User Outcome

The game has one consistent dark digital-world look, with colour coding for fields, cost tiers and effects.

## Scope

- Palette, fonts and colour maps
- Used shadcn components

## Non-Goals

- Light theme
- Localisation
- Unused kit components (SPEC-0036)

## Flow

1. `:root` defines the dark oklch palette and tokens in `styles.css`.
2. Game components use classes keyed to field/tier/FX ids by naming convention.
3. Dialogs and hover cards use shadcn/Radix.

## Data

Palette: oklch navy background, orange primary, cyan accent; fonts Bungee (display) and Outfit (body); 8 field colours, 5 tier colours, 11 FX element colours, bronze/silver/gold synergy ranks; HP bar green for allies and red for enemies. Used kit components: `button`, `dialog`, `hover-card` (46 are vendored).

## UI Notes

Dark-only theme; class names must match TS ids by convention (INC-039).

## Acceptance Criteria

1. Theme is a dark-only "digital world" palette (oklch, navy background, orange primary, cyan accent); Bungee display and Outfit body fonts; 8 field colours, 5 tier colours, 11 FX element colours, bronze/silver/gold synergy ranks; HP bar green for allies and red for enemies. [UI-022 · implemented · none]
2. Game UI uses only 3 of the 46 shadcn components (`button`, `dialog`, `hover-card`), plus Radix `hover-card`/`dialog` portals directly (INC-038). [UI-025 · implemented · none]

## Open Questions

- IMP-UI-06: should a light theme or other languages be supported?
- INC-038: should the 43 unused kit components be removed?
- INC-039: should duplicate CSS rules and the unused `dark` variant be cleaned up?

## Prompt Notes

- Requirements: Consistent tokens; field/tier/FX class names match TS ids.
- Entities: CSS tokens, colour maps (`bits.tsx`), shadcn `button`/`dialog`/`hover-card`.
- Approach: Tailwind v4 tokens plus bespoke CSS.
- Structure: `src/styles.css`, `src/components/game/bits.tsx`, `src/components/ui/{button,dialog,hover-card}.tsx`.
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test.
- Safeguards: Renaming a field/tier id requires matching CSS class changes.
- Tests: No tests; visual check only (colour maps cover all 8 fields, 5 tiers).
