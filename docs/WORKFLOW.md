# Development Workflow

> The map, not the manual. Each step is a skill or command that carries its own
> detail; this file only says what runs when, and in what order.

## The loop

1. **Capture** — `/jot "idea"` — save a raw thought in `docs/inbox`, your wording preserved.
2. **Process** — `/triage` — classify stable ideas into vision / principles / backlog.
3. **Groom** — `/shape <backlog item>` — turn a decided item into a small spec (stops at the readiness gate).
4. **Prompt** — `/draft-prompt <SPEC>` — turn a `ready` spec into an implementation prompt.
5. **Probe** *(optional)* — `/probe <prompt>` — stress-test the prompt until every open branch of the plan is resolved; the last cheap checkpoint before code exists.
6. **Implement** — `/build <prompt>` — build it, add tests, flip the spec `in_progress` → `implemented`.
7. **Review** — `/verify` — read the diff against the spec; APPROVE or REJECT with evidence.
8. **Check** — `/drift-check` — audit the docs for drift. The docs check also runs in the gates.

## If it goes wrong

Revert what the response changed with `git restore` (or `git checkout`), adjust
the prompt, then re-run. Small commits keep rollback cheap.

## Which command when

| You want to…                           | Run              |
| -------------------------------------- | ---------------- |
| Save a half-formed idea                | `/jot`       |
| Organize raw notes into docs           | `/triage` |
| Turn a backlog item into a spec        | `/shape`         |
| Turn a ready spec into a prompt        | `/draft-prompt`        |
| Implement a prompt                     | `/build`     |
| Review a diff against its spec         | `/verify`   |
| Audit docs for contradictions or drift | `/drift-check`    |
| Set up a new repo's harness and docs   | `/setup-harness`     |
| Stress-test a plan before building     | `/probe`   |

## Worked example

`/jot "users lose drafts when the tab closes"` → `/triage` files it
under backlog → `/shape` writes `SPEC-0007-draft-autosave.md` (`status: ready`)
→ `/draft-prompt SPEC-0007` writes the implementation prompt → `/build` builds it,
adds `tests/draft-autosave.test.ts`, sets the spec `implemented` → `/verify`
walks the acceptance criteria and returns APPROVE → `/drift-check` confirms
nothing drifted.

## Beyond the loop

`probe-plan` (pressure-test a design), `simplify` (reduce complexity after
tests pass), `drift-audit` (periodic doc drift), `log-decision` (record the
choice as an ADR), `ratchet-gate` (raise the bar once the code earns it),
`graphify` (architecture questions), `agent-browser` / `webapp-testing` (verify
UI), `impeccable` (frontend design), `clonedeps` (read a dependency's source).

## Gates you will hit

Commits run lint + types + security; pushes run tests + docs-check. Never
commit `.env`, `.db`, or data files.
