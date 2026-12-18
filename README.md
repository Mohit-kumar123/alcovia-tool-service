# Alcovia Tool Service

A model-independent HTTP tool layer for Alcovia's AI assistant, built with Node.js, Express, TypeScript, Zod and Luxon. It exposes eight tools with centralized authorization, request validation, deterministic data access and auditable actions.

## Getting Started

Requires Node.js 22.17.1 or later and npm.

```bash
npm ci
npm start
```

The service runs on `http://localhost:3000` by default. Set `PORT` to override it.

```bash
npm test              # 155 automated tests
npm run test:coverage # Coverage report
npm run dev           # Development server
```

`GET /tools` returns tool descriptions and generated JSON argument schemas. `POST /tools/<tool_name>` executes a tool. `POST /reset` restores the dataset and clears the action log.

## Dataset Findings and Decisions

- Normalized inconsistent IDs, whitespace and mixed progress date formats in memory without modifying source JSON files. Removed an identical duplicate session, S057.
- Supported multiple children per parent, multiple parents per student and ambiguous name searches without guessing a student ID.
- Used the fixed clock in `meta.json` and compared session timestamps as actual instants. Past scheduled records are not treated as upcoming, and cancelled sessions are excluded from upcoming results.
- Missing roadmaps return `not_found`; missing progress entries return an empty list. Explicit contradictions between completed milestones and newer progress entries return `needs_clarification`, rather than inventing a status.
- Duplicate FAQs use the latest applicable version. Search uses conservative keyword matching and curated aliases; unsupported queries return no results.
- Existing winter-break bookings remain unchanged because the service cannot determine whether they were intentional.

## Security and Action Rules

- Caller identity is assumed authenticated by the Alcovia app. Authorization verifies role consistency and student relationships. Explicit response projections exclude contact details and internal session notes. Internal FAQs are coach-only.
- Nonexistent and inaccessible student/session IDs receive indistinguishable authorization refusals.
- Rescheduling requires an active student, a future scheduled session, 12 hours' notice for both times, and a maximum of three successful reschedules per student per calendar month. Student/mentor conflicts and winter-break bookings are refused.
- Escalations and feedback remain available to paused students. Successful actions are recorded in `actions_log.jsonl`; no external messages are sent.

## Scope and Limitations

The JSON dataset is intentionally loaded in memory. Session changes persist across requests within the running process, not across restarts. The reset endpoint is intended for evaluation and would be restricted in production. FAQ and contradiction detection are deterministic heuristics, not general natural-language reasoning.

The runtime dependency audit reported zero vulnerabilities; moderate advisories remain in the development testing dependency tree.
