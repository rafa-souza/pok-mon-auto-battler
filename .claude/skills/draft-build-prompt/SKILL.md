---
name: draft-build-prompt
description: "Write or update the implementation prompt a coding agent will execute for a ready spec. Use when the user asks to write, generate or refresh that prompt, or to make a ready spec buildable. Does not summarise, explain or review a spec. Refuses when the spec is not `ready`."
stack-agnostic: true
---

# Spec To Implementation Prompt

## Purpose

Turn one implementation-ready spec into a scoped prompt that a coding agent can execute later.

This skill creates prompt artifacts. It does not implement code.

**Boundary:** this skill produces an executable implementation prompt file. Summarising, explaining, or reviewing a spec — for example, "three bullets for the standup" — is not this work; answer it directly instead of writing a prompt.

## Workflow

Concept names below are stable; resolve literal paths from `AGENTS.md`.

1. Read `AGENTS.md`.
2. Read, resolving paths from `AGENTS.md`:
   - the prompt-driven-development system doc, if present
   - the architecture doc (module structure, SRP, DIP, naming conventions)
   - existing prompts (`docs/prompts/*.prompt.md`)
   - the requested spec
3. Read source docs and related decisions listed in the spec frontmatter.
4. Check the spec status. If status is not `ready`, stop — list what is blocking readiness instead of generating a prompt from an incomplete spec.
5. Check open questions. If any block implementation, stop and list them instead of inventing answers.
6. Read any existing prompts for specs with overlapping domain or shared patterns. Mirror their structure where applicable.
7. Search the affected domain modules for existing functions that overlap with the spec's requirements. Note reusable functions in the Operations section to prevent duplication.
8. Run the project's spec-hash helper (`node spec-sha.mjs` or `uv run python spec_sha.py`, per the harness) and create or update the implementation prompt for the spec, recording the output as `spec_sha` in the prompt frontmatter.

## Prompt Structure

Use this shape:

```markdown
---
spec: SPEC-000N
spec_sha: <output of the project's spec-hash helper for docs/specs/SPEC-000N-name.md>
---

# Implementation Prompt: SPEC-000N Name

## Source Spec

- docs/specs/SPEC-000N-name.md

## Requirements

## Entities

## Approach

## Structure

## Operations

## Norms

## Safeguards

## Verification
```

## Section Guidance

- **Requirements**: restate the user outcome, scope, acceptance criteria, and non-goals directly from the spec. Do not reinterpret — copy with precision.
- **Entities**: tables, domain terms, relationships, and important fields. Include any migration number if the spec defines one.
- **Approach**: implementation strategy and sequencing. Note key dependencies and the order they must be resolved.
- **Structure**: likely files, modules, components, server actions, queries, schemas, and tests. Treat as a guide, not a contract.
- **Operations**: concrete numbered steps the coder will follow in order. Derive from the spec's Flow, Data, and UI Notes sections. Lead each unit with its test: the step that writes the test for an acceptance criterion comes **before** the step that implements it, and each test step names the command and states that the run must fail until the implementation lands — write "run it and see it fail", so the artifact and the assertion cannot drift. Follow this default order unless the spec requires otherwise: test (red) → implementation → spec status update, adding scaffolding (migration, domain types, repository, server helpers, UI) ahead of the test it serves. A change the spec marks as not testable is the explicit exception: say so in the prompt instead of inventing a test. Each step should be independently committable. Be specific enough that the coder does not need to re-read the spec. For each step that creates a new function, note any existing function with similar logic that should be reused or extended instead.
- **Norms**: repo conventions, product tone, copy guidelines, accessibility, testing expectations, and commit format. State the pyramid at this scale: one test per acceptance criterion or per unit, integration only where the spec names one. Include any copy the spec has already validated. Restate the relevant architecture rules from the project's architecture doc (e.g. `docs/architecture.md`) — separation of responsibilities, dependency direction, DRY, and any file or function size limits — rather than assuming a specific stack.
- **Safeguards**: translate the spec's Non-Goals and Prompt Notes > Safeguards into explicit prohibitions. Phrase as "Do not..." statements. Include scope boundaries, privacy constraints, and forbidden patterns, and restate the project's own architecture anti-patterns from its architecture doc (for example: do not violate layering or dependency direction, do not duplicate business logic across files, do not create god functions or god files). Do not invent stack-specific rules the project does not state.
- **Verification**: map each Acceptance Criterion to at least one check — automated command, data query, or manual step. For a new unit, name its test together with the run that showed it red, then the same run green. End with a statement that the work is done when every AC passes and the spec status is updated.

## Guardrails

- Stay within the scope boundary defined in the project's scope doc unless the user says otherwise.
- Use the project's accepted stack — derive it from the ADRs listed in the spec frontmatter.
- Keep prompts small enough to review before code generation.

## Output

End with:

- Prompt file created or updated.
- Source spec used.
- Blocking open questions, or `None`.

## Pipeline

Previous stage: `shape-spec`. Next stage: `build-from-prompt` — implement the generated prompt. Report the prompt path so it can be run next.

Before implementing, offer to **stress-test the prompt with `probe-plan`** (`/probe`). The prompt is the last artifact before code, and this is the cheapest place to catch a wrong assumption — once code exists, the same mistake costs a rewrite.
