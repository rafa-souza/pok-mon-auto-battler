---
id: SPEC-0035
title: Server error handling, capture and reporting
status: implemented
priority: P2
release: "baseline"
created_at: 2026-12-02
updated_at: 2026-12-02
source_docs:
  - docs/system/overview.md
related_decisions: []
depends_on: [SPEC-0034]
blocks: []
tests: []
baseline:
  source: reverse-engineering
  requirements: [APP-007, APP-008, APP-009, APP-010, APP-011, APP-012]
  known_issues: [INC-035, INC-036]
---

# SPEC-0035: Server error handling, capture and reporting

## Purpose

Describes the layers that turn server and client failures into a safe HTML 500 page and error reports. Code: `src/start.ts` (middleware), `src/server.ts` (fetch entry), `src/lib/error-capture.ts`, `src/lib/error-page.ts`, `src/lib/lovable-error-reporting.ts`.

## User Outcome

When the server fails, the player gets a clear "This page didn't load" page instead of a raw error, and failures are captured for diagnosis.

## Scope

- Request middleware for errors and CSRF
- Fetch-entry normalisation of swallowed h3 errors
- Global error capture and `describeError`
- Static error page
- Client error reporting hook

## Non-Goals

- Client error boundary UI (SPEC-0034)
- Server functions (none exist)

## Flow

1. A request enters `server.ts`, which lazy-imports the Start server entry.
2. `start.ts` middleware `[errorMiddleware, csrfMiddleware]`: errors with `statusCode` are rethrown; others are logged and answered with `renderErrorPage()` (HTML 500).
3. If a 5xx JSON response matches h3's swallowed-error body, `server.ts` replaces it with the static 500 page and logs the last captured error.

## Data

`error-capture.ts` keeps the last Error for 5000 ms (`consumeLastCapturedError`); `describeError` expands stack, status and cause chain (depth 5, max 8000 chars). h3 swallowed body: `{unhandled: true, message: "HTTPError"}`. Client: `window.__lovableEvents.captureException` / `__lovableReportRuntimeError`.

## UI Notes

Self-contained light-theme HTML page: "This page didn't load", Try again (reload), Go home.

## Acceptance Criteria

1. Layer 1 (`start.ts`): request middleware `[errorMiddleware, csrfMiddleware]`; errors with a `statusCode` are rethrown, any other error is logged and answered with `renderErrorPage()` (HTML 500). [APP-007 · implemented · none]
2. Layer 2 (`server.ts`): a custom fetch entry lazy-imports the Start server entry; a 5xx JSON response matching h3's swallowed-error body (`{unhandled: true, message: "HTTPError"}`) is replaced by the static HTML 500 page and the last captured error is logged (INC-036). [APP-008 · implemented · none]
3. `error-capture.ts` patches `console.error` and registers `error`/`unhandledrejection` listeners at import time, keeps the last Error for 5000 ms (`consumeLastCapturedError`), and `describeError` expands stack, status and cause chain (depth 5, max 8000 chars); one global slot is shared by concurrent requests (INC-035). [APP-009 · implemented · none]
4. `renderErrorPage()` returns a self-contained light-theme HTML page ("This page didn't load", Try again = reload, Go home). [APP-010 · implemented · none]
5. CSRF protection applies only to server functions (`handlerType === "serverFn"`) and there are none yet. [APP-011 · implemented (precautionary) · none]
6. `reportLovableError` forwards to `window.__lovableEvents.captureException` / `__lovableReportRuntimeError` when present (editor preview only) and does nothing on the server or outside Lovable. [APP-012 · implemented · none]

## Open Questions

- INC-035: should error attribution be per request instead of one global 5 s slot?
- INC-036: are two overlapping 500-page layers intended, given the h3 body quirk?
- IMP-TOOL-01: is Cloudflare the intended host for this error path?

## Prompt Notes

- Requirements: Never leak raw server errors; keep status-coded errors intact.
- Entities: `errorMiddleware`, `csrfMiddleware`, `renderErrorPage`, `consumeLastCapturedError`, `describeError`.
- Approach: Two layers: Start middleware and fetch-entry normalisation.
- Structure: `src/start.ts`, `src/server.ts`, `src/lib/error-capture.ts`, `src/lib/error-page.ts`, `src/lib/lovable-error-reporting.ts`.
- Operations: Read-only baseline.
- Norms: AGENTS.md: game rules live in pure modules under src/game (no React, no Math.random; seeded `makeRng` only); the UI dispatches actions and renders state; keep tests in src/test. Lovable template files: change only when necessary.
- Safeguards: `error-capture.ts` patches globals at import time; keep it server-safe.
- Tests: Missing: middleware status passthrough vs 500 (H13), h3 body replacement, capture TTL, `describeError` depth/length limits, reporting no-op outside Lovable.
