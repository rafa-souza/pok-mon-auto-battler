---
name: drift-audit
description: "Audit the whole doc set for contradictions, duplicates, unclear principles, misplaced ideas and scope creep, or for drift between docs and code. Use when the user asks whether the docs agree, what no longer matches the implementation, for a product-doc audit, or an architecture/constraints alignment check. Not for one change — a diff goes to verify-change. Proposes scoped edits only."
stack-agnostic: true
---

# Check Doc Consistency

## Purpose

Review product-thinking Markdown files for drift, contradiction, duplication, and scope creep. Recommend precise edits that make the existing product direction clearer without adding new ambitions.

## Workflow

1. Read `AGENTS.md` first.
2. Read all Markdown files under the repository, prioritizing `docs/**/*.md`.
3. Include inbox notes only as source context:
   - Use processed inbox notes to understand source material.
   - Do not treat raw inbox wording as stable product direction if it conflicts with stable docs.
   - Flag unprocessed inbox notes separately if they contain ideas not reflected elsewhere.
4. Compare stable docs across:
   - Product vision and philosophy.
   - Design and AI principles.
   - Experience flows.
   - System architecture.
   - Product and technical constraints.
   - Backlog and decisions.
5. Identify only meaningful issues.

## Mode: drift against the code

Use this mode when the question is whether the docs still describe the code —
"what drifted", "does this match the implementation", "is this still true". The
workflow above compares documents with each other; this mode compares a document
with the code, the tests and the documented gates. It is still read-only.

1. Read `AGENTS.md` and resolve the normative docs, the code entry points and
   the documented gates.
2. Enumerate the falsifiable claims in the docs: a command, a field, a contract,
   a behaviour, a component, a limit.
3. Verify each claim against the code, the tests or the configuration. When the
   claim is about behaviour and the project documents a local gate, run it and
   keep the command and result. Otherwise cite the code or test and mark the
   claim as not verified; do not guess.
4. Filter by status and intent. A `draft` or `ready` spec, a roadmap item, a
   backlog note or a `proposed` decision describes the future and is not drift.
5. Classify each remaining divergence:
   - **defect** — code and doc disagree and the doc is the contract;
   - **intentional evolution** — a later decision changed the contract;
   - **stale doc** — the code is the contract and the doc did not follow.
   If the evidence cannot separate evolution from staleness, report an open
   question instead of a defect.
6. Report with `file:line` on both sides and a proposed scoped edit. Never
   modify a file.

Reuse the project's existing sensors: the docs-check `spec_sha` comparison for
prompt/spec pairs, and the documented gates for behaviour claims. Do not add a
scanner or a dependency.

## Review Checklist

Look for:

- Contradictions between docs.
- Duplicated ideas that should be consolidated or cross-referenced.
- Principles that are vague, overloaded, or not actionable.
- Ideas that belong in another file.
- Features that violate the simplicity philosophy.
- Architecture decisions or components not reflected in constraints.
- Backlog items that imply product scope expansion without support from vision or constraints.
- Claims that no longer match the code, tests or documented gates (drift).
- Planned features or proposed decisions described as if they were already implemented.
- Product-facing language that conflicts with the project's interface language direction (per `AGENTS.md`).

## Edit Policy

- Propose edits first unless the user explicitly asks to apply them.
- Keep edits scoped to consistency, clarity, routing, and deduplication.
- Do not add features, modules, or architecture components to solve inconsistencies.
- Prefer removing, moving, merging, or clarifying over expanding.
- Preserve the user's intent and terminology.
- If the right fix requires a product decision, write it as an open question.
- In drift mode, every finding is a proposal: read the code, never edit it.

## Output Format

Start with findings, ordered by severity:

```markdown
## Findings

- [High/Medium/Low] File/path: issue and why it matters.
  Proposed edit: ...
```

Then include:

```markdown
## Suggested Edits

- ...

## Open Questions

- ...
```

If no meaningful issues are found, say that clearly and mention any residual risk.
