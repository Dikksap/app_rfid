# Getting Started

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
2. [Prerequisites](#prerequisites)
3. [Project Structure](#project-structure)
4. [Installation](#installation)
5. [Running the Application](#running-the-application)
6. [Vite Proxy Configuration](#vite-proxy-configuration)
7. [Verification Steps](#verification-steps)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This guide helps you set up and run the Express + React Starter project locally. The backend is built with Express, and the frontend uses React with Vite. You will start two development servers: one for the backend API and one for the frontend UI.

## Prerequisites
Before starting, ensure your environment meets these requirements:
- Node.js version 20.19 or newer, or Node.js 22.12 or newer
- npm (comes bundled with Node.js)

You can verify your installation by running:
- node --version
- npm --version

If either command fails, install or update Node.js from the official website.

**Section sources**
- [README.md:5-8](file://README.md#L5-L8)

## Project Structure
The repository is organized into two main parts:
- backend: Express server that serves API endpoints
- frontend: React application served by Vite

```mermaid
graph TB
subgraph "Backend"
B_pkg["package.json"]
B_app["app.js"]
end
subgraph "Frontend"
F_pkg["package.json"]
F_vite["vite.config.js"]
end
Client["Browser"] --> |HTTP GET /api/*| Backend["Express Server<br/>http://localhost:3000"]
Client --> |Serves UI| Frontend["Vite Dev Server<br/>http://localhost:5173"]
Frontend --> |Proxy /api| Backend
```

**Diagram sources**
- [backend/app.js:1-20](file://backend/app.js#L1-L20)
- [frontend/vite.config.js:1-13](file://frontend/vite.config.js#L1-L13)

**Section sources**
- [backend/package.json:1-15](file://backend/package.json#L1-L15)
- [frontend/package.json:1-24](file://frontend/package.json#L1-L24)

## Installation
Follow these steps to install dependencies for both backend and frontend.

### Install Backend Dependencies
1. Open a terminal and navigate to the backend directory.
2. Copy the example environment file if it exists:
   - cp .env.example .env
3. Install dependencies:
   - npm install
4. Start the backend development server:
   - npm run dev

Notes:
- The backend script uses Node’s watch mode during development.
- The default backend port is 3000 unless overridden by an environment variable.

**Section sources**
- [README.md:14-21](file://README.md#L14-L21)
- [backend/package.json:6-13](file://backend/package.json#L6-L13)
- [backend/app.js:1-6](file://backend/app.js#L1-L6)

### Install Frontend Dependencies
1. Open a second terminal and navigate to the frontend directory.
2. Install dependencies:
   - npm install
3. Start the frontend development server:
   - npm run dev

Notes:
- The frontend runs on http://localhost:5173 by default.
- Requests to /api are proxied to the backend.

**Section sources**
- [README.md:23-29](file://README.md#L23-L29)
- [frontend/package.json:6-11](file://frontend/package.json#L6-L11)

## Running the Application
Use two separate terminals to run both servers concurrently.

Terminal 1 — Backend
- cd backend
- cp .env.example .env (if present)
- npm install
- npm run dev

Terminal 2 — Frontend
- cd frontend
- npm install
- npm run dev

After both servers are running:
- Open http://localhost:5173 in your browser to view the React app.
- The frontend proxies API requests to the backend at http://localhost:3000.

**Section sources**
- [README.md:10-31](file://README.md#L10-L31)

## Vite Proxy Configuration
The frontend uses Vite’s proxy to forward API calls to the backend.

How it works:
- When the React app makes a request to /api/..., Vite forwards it to http://localhost:3000.
- This avoids CORS issues during development and keeps API paths simple in the frontend code.

Key configuration points:
- Proxy target: http://localhost:3000
- Proxy path prefix: /api

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server<br/> : 5173"
participant Express as "Express Server<br/> : 3000"
Browser->>Vite : GET /api/hello
Vite->>Express : GET /api/hello
Express-->>Vite : JSON response
Vite-->>Browser : JSON response
```

**Diagram sources**
- [frontend/vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)
- [backend/app.js:9-15](file://backend/app.js#L9-L15)

**Section sources**
- [frontend/vite.config.js:1-13](file://frontend/vite.config.js#L1-L13)

## Verification Steps
Confirm that both servers are running correctly.

1. Check the backend health endpoint:
   - curl http://localhost:3000/api/health
   - Expected: a JSON object indicating status ok
2. Check the hello endpoint:
   - curl http://localhost:3000/api/hello
   - Expected: a JSON object with a message
3. Open the frontend:
   - Visit http://localhost:5173
   - Ensure the page loads without errors
4. Verify API proxying from the frontend:
   - If the app calls /api/hello, confirm the response reaches the backend via the Vite proxy

Tips:
- If the frontend cannot reach the backend, ensure the backend is running on port 3000.
- If you changed the backend port, update the proxy target accordingly.

**Section sources**
- [backend/app.js:9-15](file://backend/app.js#L9-L15)
- [frontend/vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)

## Troubleshooting Guide

Common issues and resolutions:

- Port conflict on the backend (port 3000)
  - Symptom: Error stating the port is already in use when starting the backend.
  - Resolution:
    - Stop any process using port 3000.
    - Or change the backend port by setting PORT in backend/.env.
    - Restart the backend server.

- Port conflict on the frontend (port 5173)
  - Symptom: Error stating the port is already in use when starting Vite.
  - Resolution:
    - Stop any process using port 5173.
    - Or configure Vite to use another port.

- Dependency installation failures
  - Symptom: npm install fails with network or permission errors.
  - Resolution:
    - Ensure Node.js version is 20.19+ or 22.12+.
    - Clear npm cache and retry:
      - npm cache clean --force
      - Remove node_modules and package-lock.json, then reinstall.
    - Try installing in each folder separately:
      - cd backend && npm install
      - cd ../frontend && npm install

- Frontend cannot call backend APIs
  - Symptom: Network errors or CORS errors when calling /api endpoints.
  - Resolution:
    - Confirm the backend is running on http://localhost:3000.
    - Confirm Vite proxy target is set to http://localhost:3000.
    - Check that the frontend is requesting /api paths.

- Environment variables not loaded
  - Symptom: Backend does not read PORT or other env values.
  - Resolution:
    - Ensure backend/.env exists and contains the desired variables.
    - Restart the backend after editing .env.

**Section sources**
- [README.md:33-39](file://README.md#L33-L39)
- [backend/app.js:1-6](file://backend/app.js#L1-L6)
- [frontend/vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)

## Conclusion
You now have the full-stack starter running locally. Use the two-terminal workflow to keep the backend and frontend servers active during development. If you encounter issues, consult the troubleshooting section and verify ports, environment variables, and dependency installations.