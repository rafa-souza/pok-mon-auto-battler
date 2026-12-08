# Specs

One file per spec, `SPEC-NNNN-<slug>.md`, with its status in the frontmatter
(`draft` → `ready` → `in_progress` → `implemented`, or `paused` / `rejected`). See
`.claude/skills/shape-spec/SKILL.md` for the template and the readiness gate.

## Baseline (reverse-engineered, 2026-12-02)

Every spec below has `release: "baseline"`: it records behaviour that already
existed when the workflow was adopted. Acceptance criteria end with a trace
`[REQ-ID · baseline status · test]`, where the baseline status is one of
`implemented+tested`, `implemented`, `partial`, `dead`, `doc-only`, `planned`. `known_issues`
point to [../system/known-inconsistencies.md](../system/known-inconsistencies.md).
New specs from `/shape` continue the numbering after the last baseline id.

### Economy & shop

<a id="economy-shop"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0001](SPEC-0001-round-income-interest-streak.md) Round income, interest and streak bonus | `implemented` | P0 | ECON-001, ECON-002, ECON-003, ECON-004, ECON-005, ECON-006, ECON-007, ECON-024, ECON-025, ECON-028, ECON-029 | INC-009, INC-013, INC-021 |
| [SPEC-0002](SPEC-0002-experience-and-levels.md) Experience and player levels | `implemented` | P0 | ECON-008, ECON-009, ECON-010 | INC-007, INC-015, INC-021 |
| [SPEC-0003](SPEC-0003-shop-odds-reroll-lock.md) Shop, odds, reroll and lock | `implemented` | P0 | ECON-011, ECON-012, ECON-013, ECON-020, ECON-021, ECON-022, ECON-023, ECON-026, ECON-027 | INC-015, INC-007, INC-021 |
| [SPEC-0004](SPEC-0004-buy-sell-and-shared-pool.md) Buying, selling and the shared unit pool | `implemented` | P0 | ECON-014, ECON-015, ECON-016, ECON-017, ECON-018, ECON-019 | INC-015 |

### Board & placement

<a id="board-placement"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0005](SPEC-0005-board-bench-team-limit-moves.md) Board, bench, team limit and unit moves | `implemented` | P0 | BOARD-001, BOARD-002, BOARD-003, BOARD-004, BOARD-005, BOARD-006, BOARD-007, BOARD-008 | INC-011, INC-015 |
| [SPEC-0006](SPEC-0006-buy-drop-target-and-bench-compaction.md) Buying onto a drop target and bench compaction | `implemented` | P1 | BOARD-009, BOARD-010, BOARD-011 |  |
| [SPEC-0007](SPEC-0007-combat-grid-mapping-ui-and-enemy-placement.md) Combat grid mapping, board UI rules and enemy placement | `implemented` | P1 | BOARD-012, BOARD-013, BOARD-014, BOARD-015, BOARD-016, BOARD-017 | INC-005, INC-012 |

### Merge & digivolution

<a id="merge-digivolution"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0008](SPEC-0008-three-of-a-kind-merge.md) Three-of-a-kind merge into the next star | `implemented` | P0 | MERGE-001, MERGE-002, MERGE-003, MERGE-004, MERGE-005, MERGE-012, MERGE-013, MERGE-014, MERGE-016 | INC-004, INC-015 |
| [SPEC-0009](SPEC-0009-digivolution-queue-and-cutscene.md) Digivolution event queue and cutscene | `implemented` | P1 | MERGE-006, MERGE-007, MERGE-008, MERGE-009, MERGE-010, MERGE-011, MERGE-015 | INC-026, INC-020 |

### Game flow

<a id="game-flow"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0010](SPEC-0010-phase-machine-and-actions.md) Phase machine, action set and game start | `implemented` | P0 | FLOW-001, FLOW-002, FLOW-003, FLOW-004, FLOW-005, FLOW-006, FLOW-015 | INC-012, INC-015 |
| [SPEC-0011](SPEC-0011-round-resolution-hp-and-game-over.md) Round resolution, HP loss and game over | `implemented` | P0 | FLOW-007, FLOW-008, FLOW-009, FLOW-010, FLOW-011, FLOW-012 | INC-012 |
| [SPEC-0012](SPEC-0012-seeds-determinism-and-product-goals.md) Seeds, reducer purity and product goals | `implemented` | P1 | FLOW-013, FLOW-014, FLOW-016, FLOW-017 | INC-023, INC-051 |

### Combat

<a id="combat"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0013](SPEC-0013-tick-simulation-and-outcome.md) Deterministic tick simulation, targeting, movement and fight outcome | `implemented` | P0 | CMB-001, CMB-002, CMB-003, CMB-004, CMB-005, CMB-009, CMB-010, CMB-011, CMB-012, CMB-014, CMB-015, CMB-022, CMB-023, CMB-027, CMB-028 | INC-001, INC-002, INC-003 |
| [SPEC-0014](SPEC-0014-damage-mana-and-cast-effects.md) Damage pipeline, mana, casting and cast effects | `implemented` | P0 | CMB-006, CMB-007, CMB-008, CMB-013, CMB-016, CMB-017, CMB-018, CMB-019 | INC-006 |
| [SPEC-0015](SPEC-0015-combat-events-replay-and-fight-entry.md) Combat frames, events, held damage and fight entry | `implemented` | P1 | CMB-020, CMB-021, CMB-024, CMB-025, CMB-026 | INC-010, INC-016, INC-030 |

### Skills & moves

<a id="skills-moves"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0016](SPEC-0016-signature-moves-and-patterns.md) Signature moves, 17 delivery patterns and their numbers | `implemented` | P0 | SKL-001, SKL-002, SKL-003, SKL-004, SKL-005, SKL-006, SKL-007, SKL-008, SKL-009, SKL-016, SKL-017, SKL-018, SKL-019 | INC-018 |
| [SPEC-0017](SPEC-0017-recipients-pull-and-descriptions.md) Spell recipients, pull geometry and skill descriptions | `implemented` | P1 | SKL-010, SKL-011, SKL-012, SKL-013, SKL-014, SKL-015, SKL-020 | INC-017, INC-030 |

### Synergies & roles

<a id="synergies-roles"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0018](SPEC-0018-field-synergies.md) Field synergies (8 fields, thresholds and combat bonuses) | `implemented` | P0 | SYN-001, SYN-002, SYN-003, SYN-004, SYN-005, SYN-006, SYN-007, SYN-008, SYN-010, SYN-011 | INC-031, INC-044, INC-047 |
| [SPEC-0019](SPEC-0019-fields-panel.md) Fields panel (active synergies display and hover highlight) | `implemented` | P2 | SYN-009 |  |
| [SPEC-0020](SPEC-0020-combat-roles-and-pace.md) Combat roles and pace profiles per evolution line | `implemented` | P1 | ROLE-001, ROLE-002, ROLE-003, ROLE-004, ROLE-005, ROLE-006, ROLE-007 |  |

### Bots

<a id="bots"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0021](SPEC-0021-bot-roster-economy-and-leveling.md) Seven AI tamers, fair economy and level curve | `implemented` | P1 | BOT-001, BOT-002, BOT-003, BOT-004, BOT-005, BOT-006, BOT-019, BOT-020 | INC-034, INC-052 |
| [SPEC-0022](SPEC-0022-bot-shopping-merging-and-placement.md) Bot shopping, merging, roster packing and placement | `implemented` | P1 | BOT-007, BOT-008, BOT-009, BOT-010, BOT-011, BOT-012, BOT-013 | INC-004, INC-005 |
| [SPEC-0023](SPEC-0023-background-fights-damage-and-elimination.md) Bot background fights, damage, elimination and balance envelope | `implemented` | P1 | BOT-014, BOT-015, BOT-016, BOT-017, BOT-018 | INC-010, INC-032 |

### Missions

<a id="missions"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0024](SPEC-0024-campaign-content-and-tuning.md) Mission campaigns, stage boards and difficulty tuning | `implemented` | P1 | MSN-001, MSN-006, MSN-007, MSN-008, MSN-009, MSN-010, MSN-011, MSN-012, MSN-013, MSN-019 | INC-005, INC-066 |
| [SPEC-0025](SPEC-0025-mission-run-and-hp.md) Mission run: start, stage progression and HP loss | `implemented` | P1 | MSN-003, MSN-014, MSN-015, MSN-016, MSN-020 | INC-016 |
| [SPEC-0026](SPEC-0026-mission-select-unlocks-and-clears.md) Mission select, star unlocks and clear persistence | `implemented` | P2 | MSN-002, MSN-004, MSN-005, MSN-017, MSN-018 | INC-022, INC-024 |

### Roster & data

<a id="roster-data"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0027](SPEC-0027-roster-definitions-and-base-stats.md) Roster definitions and base stat formula | `implemented` | P0 | DATA-001, DATA-002, DATA-003, DATA-004, DATA-007, DATA-008, DATA-013, DATA-014 | INC-029, INC-044 |
| [SPEC-0028](SPEC-0028-sprites-audio-and-asset-policy.md) Sprite, audio assets and asset policy | `implemented` | P2 | DATA-005, DATA-006, DATA-009, DATA-010, DATA-011, DATA-012, DATA-015 | INC-028, INC-043, INC-048 |

### Presentation

<a id="presentation"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0029](SPEC-0029-game-screens-header-and-panels.md) Game screens, header and side panels | `implemented` | P0 | UI-001, UI-018, UI-019, UI-020, UI-021, UI-026, UI-027 | INC-020, INC-021, INC-024, INC-065 |
| [SPEC-0030](SPEC-0030-board-render-drag-drop-and-highlights.md) Board rendering, drag and drop and highlights | `implemented` | P0 | UI-003, UI-004, UI-005, UI-006, UI-007, UI-008, UI-009, UI-012 | INC-008, INC-020 |
| [SPEC-0031](SPEC-0031-sprite-sizing-and-hit-boxes.md) Sprite sizing and hit boxes | `implemented` | P1 | UI-010, UI-011 | INC-008 |
| [SPEC-0032](SPEC-0032-combat-replay-spell-effects-and-impact-hold.md) Combat replay, spell effects and impact hold | `implemented` | P1 | UI-002, UI-013, UI-014, UI-015, UI-016, UI-017, UI-023, UI-024 | INC-019, INC-020, INC-025, INC-039, INC-040 |
| [SPEC-0033](SPEC-0033-theme-and-component-kit-usage.md) Visual theme and UI kit usage | `implemented` | P2 | UI-022, UI-025 | INC-038, INC-039 |

### App shell

<a id="app-shell"></a>

| Spec | Status | Priority | Baseline requirements | Known issues |
| --- | --- | --- | --- | --- |
| [SPEC-0034](SPEC-0034-routing-ssr-and-document-head.md) Routing, SSR and document head | `implemented` | P1 | APP-001, APP-002, APP-003, APP-004, APP-005, APP-006, APP-020 | INC-037, INC-046 |
| [SPEC-0035](SPEC-0035-server-error-handling-and-reporting.md) Server error handling, capture and reporting | `implemented` | P2 | APP-007, APP-008, APP-009, APP-010, APP-011, APP-012 | INC-035, INC-036 |
| [SPEC-0036](SPEC-0036-styles-ui-kit-tooling-and-project-rules.md) Styles pipeline, UI kit, tooling and project rules | `implemented` | P2 | APP-013, APP-014, APP-015, APP-016, APP-017, APP-018, APP-019, APP-021 | INC-038, INC-039, INC-045 |
