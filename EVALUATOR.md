# Evaluator checklist — Issue Intake assessment

## Setup verification

1. `npm install` succeeds on Node 18+.
2. `npm start` serves UI at `/` and API under `/api/issues`.
3. `npm run seed` is idempotent if you re-run (this reference skips when rows exist).

## Functional checks

- [ ] POST create validates required fields and enums; returns **201** with persisted row including `summary`, `suggested_next_action`, `escalation_flag`.
- [ ] GET list supports combined filters; invalid filter values handled sensibly (ignored or 400 — either OK if documented).
- [ ] GET by id returns **404** for unknown id.
- [ ] PUT updates fields; summary/action **regenerate** when description or title changes; escalation **recomputed** on update.
- [ ] Escalation rule is documented and behaves consistently (high priority and/or overdue open issues).

## Quality signals

- Separation of HTTP handlers vs domain/automation helpers.
- No secrets committed; optional LLM behind env var is a plus.
- README allows a reviewer to run and test in under 10 minutes.

## Red flags

- Summary/action hard-coded per row with no shared function.
- SQL built from unsanitized user strings.
- No validation on write paths.
