# Issue Intake & Smart Summary System

Practical assessment project: support/ops **issue intake** with **auto-generated summary and suggested next action**, **SQLite** persistence, **REST API**, **filters**, **escalation rules**, and a **small web UI**.

## Quick start

```bash
cd issue-intake-assessment
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

Optional sample rows:

```bash
npm run seed
```

## API

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/issues` | Create (title, description, priority, category; optional status, due_date) |
| GET | `/api/issues` | List; query `?status=&category=&priority=` |
| GET | `/api/issues/:id` | Single issue |
| PUT | `/api/issues/:id` | Update fields; summary/action refresh when title or description changes |

Responses are JSON. Rows use snake_case (`suggested_next_action`, `escalation_flag`) as stored in SQLite.

## Stack

- **Node.js** + **Express**
- **SQLite** via [`sqlite`](https://www.npmjs.com/package/sqlite) + `sqlite3` (file DB, no separate server)
- **Automation layer**: `services/ai.js` — rule-based summary/action (no API key). Optional LLM can replace this module.

## Escalation rule

`escalation_flag` is `1` when **priority is `high`** OR **due_date is in the past** and status is not `resolved` / `closed`. Recomputed on create and update.

## Candidate deliverables

See `CANDIDATE_BRIEF.md`. Evaluators use `EVALUATOR.md`.

## Example `curl`

```bash
curl -s -X POST http://localhost:3000/api/issues -H "Content-Type: application/json" ^
  -d "{\"title\":\"API down\",\"description\":\"Deploy failing on prod.\",\"priority\":\"high\",\"category\":\"technical\"}"
```

(PowerShell: use `` ` `` for line continuation or a single line.)
