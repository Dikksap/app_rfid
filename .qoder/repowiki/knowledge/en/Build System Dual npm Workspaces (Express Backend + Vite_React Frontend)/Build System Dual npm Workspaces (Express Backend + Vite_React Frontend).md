---
kind: build_system
name: 'Build System: Dual npm Workspaces (Express Backend + Vite/React Frontend)'
category: build_system
scope:
    - '**'
source_files:
    - backend/package.json
    - frontend/package.json
    - frontend/vite.config.js
    - backend/.env.example
---

## Approach

This repository is a monorepo with two independent Node.js projects — an Express backend under `backend/` and a Vite/React frontend under `frontend/`. There is no top-level build orchestration tool (no Makefile, no Dockerfile, no CI pipeline, no `docker-compose.yml`, no `.github/` directory). Build and dev workflows are delegated entirely to each project's own `package.json` scripts and the underlying toolchains (`node`, `vite`).

## Key Files

- `backend/package.json` — defines the Express server. Scripts:
  - `dev`: `node --watch app.js` (hot-reload via Node's built-in file watcher)
  - `start`: `node app.js`
  - Uses ESM (`"type": "module"`) and loads env vars via `dotenv`.
- `frontend/package.json` — defines the Vite/React SPA. Scripts:
  - `dev`: `vite`
  - `build`: `vite build`
  - `lint`: `oxlint`
  - `preview`: `vite preview`
  - Linting uses Oxlint (`oxlint` v1.94) rather than ESLint.
- `frontend/vite.config.js` — configures the React plugin and a dev-server proxy that forwards `/api` requests to `http://localhost:3000` (the Express backend).
- `backend/.env.example` — documents required environment variables for the backend.
- Root `package-lock.json` — present at the repo root but there is no root `package.json`; it appears to be a leftover or manually placed lockfile and is not consumed by any script.

## Architecture & Conventions

- **Independent package managers**: Each subproject has its own `package.json`, `package-lock.json`, and `node_modules/`. There is no npm workspaces configuration at the root; dependencies are installed per-project.
- **ESM-only**: Both `backend/package.json` and `frontend/package.json` declare `"type": "module"`, so all source files use ES module syntax (`import`/`export`).
- **Dev-time API proxying**: The frontend's Vite dev server proxies `/api` to the backend running on port 3000, so the frontend and backend can be started independently in separate terminals.
- **No shared build layer**: There is no cross-cutting build script that builds both sides together. To run the full stack locally, you start the backend with `npm run dev` from `backend/` and the frontend with `npm run dev` from `frontend/`.
- **Linting is per-project**: Only the frontend declares a lint step (`oxlint`); the backend has no lint script defined.

## Constraints & Rules

- No Makefile, Dockerfile, docker-compose, CI configuration, release automation, or version-bumping script exists anywhere in the repository (verified by searching for `Makefile|Dockerfile|docker-compose|\.github|ci/|build\.sh|release` — zero matches).
- Dependency versions are pinned via per-project `package-lock.json` files; there is no lockfile at the repository root that participates in the build.
- The frontend build output goes to `frontend/dist/` (as indicated by the directory tree), produced by `vite build`.
- The backend runs directly with Node (`node app.js`); there is no process manager (PM2, systemd unit, etc.) configured.