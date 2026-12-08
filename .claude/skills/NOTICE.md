# Third-party notice

The skills, commands and the `spec-auditor` agent under `.claude/` are adapted
from [ricardowendell/agent-skills](https://github.com/ricardowendell/agent-skills)
(commit `c1f2d63`), © 2026 Ricardo Wendell, released under the MIT License. The
full license text is in [LICENSE](LICENSE) and must stay with these files.

## What changed from upstream

- Every skill, slash command and the subagent were **renamed** (table below), and
  every cross-reference inside the files was updated to the new names.
- Each skill's `description` was lightly reworded; the triggers and refusals are
  the same as upstream.
- `python-luminary` and `rust-luminary` were left out (this repo is TypeScript).
- Upstream's own test files (`*.test.mjs`) and its eval corpus were not copied;
  they test the skill catalog, not this project.
- The workflow structure (the loop, spec statuses, docs tree, gates) is unchanged,
  except that the optional blind-spot check (`/probe`) is listed as numbered
  step 5 of the loop in `templates/WORKFLOW.md`, instead of a note after the list.

## Name map

| Upstream skill | Local skill | Upstream command | Local command |
| --- | --- | --- | --- |
| `bootstrap-project-harness` | `setup-harness` | `/bootstrap` | `/setup-harness` |
| `capture-idea` | `jot-idea` | `/capture` | `/jot` |
| `process-inbox` | `triage-inbox` | `/process-inbox` | `/triage` |
| `groom-backlog` | `shape-spec` | `/groom` | `/shape` |
| `write-implementation-prompt` | `draft-build-prompt` | `/prompt` | `/draft-prompt` |
| `implement-from-prompt` | `build-from-prompt` | `/implement` | `/build` |
| `review-code` | `verify-change` | `/review-code` | `/verify` |
| `experience-review` | `inspect-ux` | `/experience-review` | `/inspect-ux` |
| `find-blind-spots` | `probe-plan` | `/blind-spots` | `/probe` |
| `audit-docs` | `drift-audit` | `/docs-check` | `/drift-check` |
| `record-decision` | `log-decision` | `/record-decision` | `/log-decision` |
| `tighten-harness` | `ratchet-gate` | `/tighten-harness` | `/ratchet` |
| `survey-inflight-work` | `map-open-work` | `/inflight` | `/open-work` |
| `sync-branch` | `catch-up-branch` | `/sync-branch` | `/catch-up` |
| `report-project-status` | `brief-status` | `/status` | `/brief` |
| `audit-code-quality` | `health-audit` | `/quality-check` | `/health-check` |
| agent `spec-reviewer` | agent `spec-auditor` | — | — |

The docs sensor keeps its upstream file name (`docs-check.mjs`); only the slash
command that runs the audit skill was renamed.
