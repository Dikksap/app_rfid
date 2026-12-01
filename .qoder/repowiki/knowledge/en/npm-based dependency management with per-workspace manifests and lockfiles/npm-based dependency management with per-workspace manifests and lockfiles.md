---
kind: dependency_management
name: npm-based dependency management with per-workspace manifests and lockfiles
category: dependency_management
scope:
    - '**'
source_files:
    - backend/package.json
    - backend/package-lock.json
    - frontend/package.json
    - frontend/package-lock.json
    - frontend/.gitignore
    - backend/.gitignore
---

## Approach

This repository is a monorepo composed of two independent Node.js workspaces — `backend/` (Express) and `frontend/` (Vite + React). Each workspace manages its own dependencies via npm, using a dedicated `package.json` plus a generated `package-lock.json` at each workspace root. There is no shared root `package.json`, no npm workspaces configuration, no Yarn/PNPM/pnpm manifest, no vendored `node_modules`, and no private registry or `GOPRIVATE`-style configuration.

## Key files

- `backend/package.json` — declares runtime dependencies (`express ^5.1.0`, `dotenv ^18.0.10`) and scripts (`dev`, `start`).
- `backend/package-lock.json` — npm lockfile pinning exact resolved versions for reproducible installs.
- `frontend/package.json` — declares runtime deps (`react ^19.3.1`, `react-dom ^19.3.1`) and dev deps (`vite ^8.4.0`, `@vitejs/plugin-react ^6.3.0`, `oxlint ^1.94.0`, `@types/react`, `@types/react-dom`).
- `frontend/package-lock.json` — npm lockfile for the frontend workspace.
- `frontend/.gitignore` — ignores `node_modules`, `dist`, `dist-ssr`, editor dirs; also lists debug logs for npm, yarn, pnpm, lerna (suggesting awareness of multiple toolchains).
- `backend/.gitignore` — ignores `node_modules` and `.env`.

## Architecture and conventions

- **Per-workspace manifests**: The backend and frontend are fully decoupled in terms of dependency resolution; there is no top-level `package.json` aggregating them.
- **Version ranges use caret (`^`)**: All third-party packages are pinned with caret ranges (e.g. `^5.1.0`, `^19.3.1`), allowing minor/patch updates while blocking major bumps.
- **Lockfiles committed**: Both `backend/package-lock.json` and `frontend/package-lock.json` exist alongside their manifests, indicating that deterministic installs are expected by committing the resolved tree.
- **No vendoring**: `node_modules/` directories are present under both workspaces but are gitignored; dependencies are fetched from the public npm registry at install time.
- **No private registry / auth**: No `.npmrc`, no `registry` overrides, no `//npm.pkg.github.com/...` scopes, and no `GOPRIVATE` equivalent are present.
- **Toolchain separation**: The frontend uses Vite as the build tool and oxlint as the linter; the backend has no lint/build step beyond running `app.js` directly via `node --watch`.
- **TypeScript types as devDependencies**: `@types/react` and `@types/react-dom` are declared under `devDependencies`, keeping runtime bundles free of type definitions.

## Conventions and constraints

- Dependencies are declared exclusively in each workspace's `package.json` under `dependencies` (runtime) or `devDependencies` (build/tooling); no transitive-only packages are manually pinned at the top level.
- Version specifiers use caret ranges (`^x.y.z`), so `npm install` resolves to the latest compatible version within the semver range, while `package-lock.json` pins the exact tree for reproducibility.
- `node_modules/` is excluded from version control in both workspaces (enforced by `.gitignore`), so dependency trees must be regenerated locally.
- There is no enforced policy on which package manager to use across the repo — the `.gitignore` templates reference npm, yarn, pnpm, and lerna debug logs, but only npm lockfiles (`package-lock.json`) are actually committed.