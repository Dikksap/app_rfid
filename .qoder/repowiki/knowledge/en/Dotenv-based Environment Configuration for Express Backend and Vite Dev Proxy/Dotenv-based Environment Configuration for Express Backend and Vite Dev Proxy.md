---
kind: configuration_system
name: Dotenv-based Environment Configuration for Express Backend and Vite Dev Proxy
category: configuration_system
scope:
    - '**'
source_files:
    - backend/app.js
    - backend/.env.example
    - backend/package.json
    - frontend/vite.config.js
    - frontend/package.json
---

## Overview

This repository is a small monorepo with an Express backend and a Vite/React frontend. The configuration surface is minimal: the backend loads environment variables via `dotenv`, and the frontend uses Vite's built-in dev server proxy to forward `/api` requests to the backend.

## Backend (Express)

- **Loader**: `backend/app.js` imports `'dotenv/config'` as its first line, which automatically populates `process.env` from a `.env` file in the project root (`backend/`).
- **Config source**: `backend/.env.example` declares one variable:
  ```
  PORT=3000
  ```
  There is no `.env` committed; developers are expected to copy this example into a local `.env`.
- **Usage**: `app.js` reads `process.env.PORT` and falls back to `3000`:
  ```js
  const port = process.env.PORT || 3000
  ```
- **Dependency**: `dotenv@^18.0.10` is listed under `dependencies` in `backend/package.json`.
- **Runtime scripts**:
  - `npm run dev` → `node --watch app.js`
  - `npm start` → `node app.js`

No other config files exist under `backend/`; there is no YAML/TOML/JSON config loader, no feature flags, and no secrets manager.

## Frontend (Vite + React)

- **Build/dev config**: `frontend/vite.config.js` is the only build-time configuration. It defines the React plugin and a dev-server proxy:
  ```js
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  }
  ```
  This means during development, any request starting with `/api` is forwarded to the Express backend on port 3000 — matching the default backend port.
- **No runtime env loading**: The frontend code does not import or read `process.env` / `import.meta.env`. All runtime behavior is driven by React components; there are no environment-specific branches in the frontend source.
- **Lint config**: `frontend/.oxlintrc.json` exists but is unrelated to application configuration.

## Conventions and Constraints

- The backend expects a `.env` file at `backend/.env` containing at least `PORT`; the example is provided in `backend/.env.example`.
- The backend defaults to port `3000` when `PORT` is absent (`process.env.PORT || 3000`).
- The frontend dev proxy hard-codes the backend URL as `http://localhost:3000` in `vite.config.js`; changing the backend port requires updating both the backend `.env` and the Vite proxy target.
- No secret management, no multi-environment config files (e.g. `.env.development` / `.env.production`), and no centralized config module exist in this repo.