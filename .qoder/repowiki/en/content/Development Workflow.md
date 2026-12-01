# Development Workflow

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [backend/app.js](file://backend/app.js)
- [backend/package.json](file://backend/package.json)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [frontend/package.json](file://frontend/package.json)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document explains the development workflow and tooling for a full-stack JavaScript application with an Express backend and a React frontend built with Vite. It covers how to run the dual-server environment, how the Vite proxy forwards API requests, hot-reloading behavior, debugging techniques, build and deployment considerations, environment configuration, common tasks, and troubleshooting steps.

## Project Structure
The repository is organized into two main packages:
- backend: Express server that serves REST endpoints under /api.
- frontend: React application served by Vite with a development proxy configured to forward /api calls to the backend.

```mermaid
graph TB
subgraph "Development Environment"
FE["Frontend (Vite)<br/>http://localhost:5173"]
BE["Backend (Express)<br/>http://localhost:3000"]
end
Client["Browser"] --> FE
FE -- "Proxy '/api' -> http://localhost:3000" --> BE
```

**Diagram sources**
- [frontend/vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)
- [backend/app.js:4-5](file://backend/app.js#L4-L5)

**Section sources**
- [README.md:1-39](file://README.md#L1-L39)

## Core Components
- Backend (Express):
  - Loads environment variables via dotenv.
  - Serves JSON middleware.
  - Exposes health and hello endpoints under /api.
  - Reads port from environment variable PORT or defaults to 3000.
- Frontend (React + Vite):
  - Uses the React plugin.
  - Runs a dev server on port 5173.
  - Proxies all /api requests to the backend at http://localhost:3000.

Key scripts:
- Backend:
  - dev: node --watch app.js (hot reload on file changes).
  - start: node app.js (production-like execution).
- Frontend:
  - dev: vite (dev server with HMR).
  - build: vite build (production build).
  - preview: vite preview (preview production build locally).

**Section sources**
- [backend/app.js:1-19](file://backend/app.js#L1-L19)
- [backend/package.json:6-13](file://backend/package.json#L6-L13)
- [frontend/vite.config.js:1-12](file://frontend/vite.config.js#L1-L12)
- [frontend/package.json:6-10](file://frontend/package.json#L6-L10)

## Architecture Overview
The development architecture uses two independent servers:
- The frontend dev server runs on port 5173 and provides fast refresh/HMR for React components.
- The backend dev server runs on port 3000 and serves API routes.
- Vite’s proxy automatically forwards any request starting with /api to the backend, so the frontend can call relative paths like /api/health without CORS concerns during development.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server<br/>Port 5173"
participant Proxy as "Vite Proxy"
participant Express as "Express Server<br/>Port 3000"
Browser->>Vite : GET /api/health
Vite->>Proxy : Matched "/api" prefix
Proxy->>Express : Forward GET /api/health
Express-->>Proxy : { status : "ok" }
Proxy-->>Vite : Response
Vite-->>Browser : { status : "ok" }
```

**Diagram sources**
- [frontend/vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)
- [backend/app.js:9-11](file://backend/app.js#L9-L11)

## Detailed Component Analysis

### Backend (Express)
Responsibilities:
- Load environment variables.
- Initialize Express and JSON parsing.
- Define /api routes.
- Start listening on PORT or default 3000.

Hot reloading:
- The dev script uses node --watch to restart the server when app.js changes.

Environment configuration:
- PORT can be set in .env; if not present, defaults to 3000.

```mermaid
flowchart TD
Start(["Start backend"]) --> LoadEnv["Load .env via dotenv"]
LoadEnv --> InitApp["Initialize Express app"]
InitApp --> UseJSON["Enable JSON body parser"]
UseJSON --> Routes["Define /api routes"]
Routes --> Listen["Listen on PORT (default 3000)"]
Listen --> Running(["Server running"])
```

**Diagram sources**
- [backend/app.js:1-19](file://backend/app.js#L1-L19)

**Section sources**
- [backend/app.js:1-19](file://backend/app.js#L1-L19)
- [backend/package.json:6-13](file://backend/package.json#L6-L13)

### Frontend (React + Vite)
Responsibilities:
- Serve React application with HMR.
- Proxy /api requests to the backend.
- Provide build and preview scripts.

Proxy behavior:
- Any request path beginning with /api is forwarded to http://localhost:3000.

```mermaid
flowchart TD
DevStart["Run 'npm run dev'"] --> ViteServer["Start Vite dev server on :5173"]
ViteServer --> WatchFiles["Watch source files for changes"]
WatchFiles --> HMR["Hot Module Replacement"]
ViteServer --> ProxyConfig["Configure proxy '/api' -> :3000"]
ProxyConfig --> ForwardAPI["Forward /api/* to backend"]
```

**Diagram sources**
- [frontend/vite.config.js:1-12](file://frontend/vite.config.js#L1-L12)
- [frontend/package.json:6-10](file://frontend/package.json#L6-L10)

**Section sources**
- [frontend/vite.config.js:1-12](file://frontend/vite.config.js#L1-L12)
- [frontend/package.json:6-10](file://frontend/package.json#L6-L10)

### Endpoints
- GET /api/health: returns a simple status object.
- GET /api/hello: returns a greeting message.

These are accessed from the frontend through relative paths; Vite proxies them to the backend during development.

**Section sources**
- [backend/app.js:9-15](file://backend/app.js#L9-L15)
- [README.md:33-36](file://README.md#L33-L36)

## Dependency Analysis
- Backend dependencies:
  - express: HTTP framework.
  - dotenv: environment variable loader.
- Frontend dependencies:
  - react, react-dom: UI library.
  - @vitejs/plugin-react: enables React support in Vite.
  - vite: dev server and build tool.
  - oxlint: linting tool.

```mermaid
graph LR
FE["frontend/package.json"] --> Vite["vite"]
FE --> React["@vitejs/plugin-react"]
FE --> ReactLibs["react, react-dom"]
FE --> Lint["oxlint"]
BE["backend/package.json"] --> Express["express"]
BE --> Dotenv["dotenv"]
```

**Diagram sources**
- [frontend/package.json:12-21](file://frontend/package.json#L12-L21)
- [backend/package.json:10-13](file://backend/package.json#L10-L13)

**Section sources**
- [frontend/package.json:1-24](file://frontend/package.json#L1-L24)
- [backend/package.json:1-15](file://backend/package.json#L1-L15)

## Performance Considerations
- Keep both dev servers running concurrently for the fastest feedback loop.
- Avoid unnecessary console logs in hot paths to reduce noise in terminal output.
- For large codebases, consider excluding heavy node_modules from watch patterns if needed (Vite and Node handle this well by default).
- When profiling, use browser DevTools for client-side performance and Node inspector for server-side profiling.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

Common issues and resolutions:
- Port conflicts:
  - If port 3000 is already in use, change the backend port by setting PORT in backend/.env and restarting the backend.
  - If port 5173 is already in use, Vite will prompt to use another port; update your browser URL accordingly.
- Proxy not forwarding /api:
  - Ensure the frontend dev server is running and the Vite proxy is configured to target http://localhost:3000.
  - Confirm the backend is listening on port 3000 (or the PORT you configured).
- Hot reload not working:
  - Backend: ensure you are using the dev script that includes node --watch.
  - Frontend: ensure you are using the dev script that starts Vite.
- Environment variables not loading:
  - Verify that backend/.env exists and contains the expected variables (e.g., PORT).
  - Restart the backend after changing .env.

Operational tips:
- Use separate terminals for frontend and backend.
- Check the terminal outputs for each server to confirm correct startup ports and messages.

**Section sources**
- [README.md:10-31](file://README.md#L10-L31)
- [backend/app.js:4-5](file://backend/app.js#L4-L5)
- [frontend/vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)

## Conclusion
You now have a clear understanding of how to run, debug, and extend the dual-server development environment. The Vite proxy simplifies API calls during development, while hot reloading accelerates iteration. Use the provided scripts and environment configuration to manage local development efficiently, and follow the troubleshooting guide to resolve common issues quickly.

[No sources needed since this section summarizes without analyzing specific files]