---
kind: error_handling
name: Minimal Error Handling in a Starter Express + React/Vite App
category: error_handling
scope:
    - '**'
source_files:
    - backend/app.js
    - frontend/src/App.jsx
---

## Overview

This repository is a minimal full-stack starter (Express backend + Vite/React frontend). Error handling is intentionally sparse — there are no custom error classes, no error middleware, no centralized error codes, and no `panic`/`recover` equivalents. Errors surface as plain JavaScript `Error` objects thrown at the call site and caught locally.

## Backend (Express)

- **File:** `backend/app.js`
- The server defines two GET routes (`/api/health`, `/api/hello`) that return JSON via `response.json()`.
- There is **no** global error-handling middleware (no `app.use((err, req, res, next) => ...)`), no try/catch around route handlers, and no structured error responses. Any unhandled exception would propagate to Node's default uncaught-exception behavior.
- No sentinel errors, error codes, or HTTP status mapping exist.

## Frontend (React + Vite)

- **File:** `frontend/src/App.jsx`
- The only error-handling logic lives inside the component's `useEffect`:
  - A local `error` state holds the thrown message; a `status` state cycles through `'loading' | 'connected' | 'disconnected'`.
  - `fetch('/api/hello')` is wrapped in `try/catch`. If `response.ok` is false, a new `Error` with the text `Request gagal (${response.status})` is thrown.
  - The catch block sets `setError(requestError.message)` and `setStatus('disconnected')`.
  - An `active` flag guards against state updates after the component unmounts.
- UI renders three connection states: loading text, connected message, and disconnected error text ("Backend tidak dapat dihubungi") accompanied by the underlying error message and a hint to ensure the backend runs on port 3000.
- There is no global fetch wrapper, no Axios interceptor, no React Error Boundary, and no retry/backoff logic.

## Conventions Observed

1. **Errors are plain `Error` instances.** Both sides construct them inline with a descriptive string rather than using typed error classes or a shared error library.
2. **Local try/catch is the propagation mechanism.** Errors do not bubble up to a central handler; each layer catches what it can and translates the failure into UI state.
3. **No HTTP error taxonomy.** The backend never sends an explicit error body; the frontend treats any non-`ok` response as a generic failure.
4. **User-facing messages are localized strings in Indonesian** (e.g., `"Halo dari Express!"`, `"Menghubungkan ke backend…"`, `"Backend tidak dapat dihubungi"`).
5. **No logging framework or log levels** are configured in either side — `console.log` is used once for the server startup message.

## Constraints / Rules

- None are enforced by linting, tests, or build configuration. The project has no ESLint rules targeting error handling, no test suite asserting error paths, and no CI step validating error contracts.
- The absence of a global Express error middleware means any future route throwing synchronously will produce a 500 from Express's default handler rather than a structured JSON error.

## Key Files

- `backend/app.js` — Express server (no error middleware).
- `frontend/src/App.jsx` — Single component containing all client-side error handling.