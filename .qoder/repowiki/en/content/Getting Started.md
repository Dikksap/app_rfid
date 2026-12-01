# Getting Started

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [docker-compose.yml](file://docker-compose.yml)
- [backend/Dockerfile](file://backend/Dockerfile)
- [frontend/Dockerfile](file://frontend/Dockerfile)
- [backend/app.js](file://backend/app.js)
- [backend/package.json](file://backend/package.json)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [frontend/package.json](file://frontend/package.json)
</cite>

## Update Summary
**Changes Made**
- Added comprehensive Docker-based setup as the primary installation method
- Updated prerequisites to emphasize Docker + Docker Compose
- Added detailed docker-compose configuration explanation
- Enhanced troubleshooting section with Docker-specific issues
- Maintained manual installation instructions as alternative approach

## Table of Contents
1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Docker Setup (Recommended)](#docker-setup-recommended)
4. [Manual Installation](#manual-installation)
5. [Project Structure](#project-structure)
6. [Running the Application](#running-the-application)
7. [Vite Proxy Configuration](#vite-proxy-configuration)
8. [Verification Steps](#verification-steps)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Conclusion](#conclusion)

## Introduction
This guide helps you set up and run the Express + React Starter project locally. The backend is built with Express, and the frontend uses React with Vite. You have two options for setup: **Docker-based deployment** (recommended) or **manual installation**. The Docker approach provides a complete development environment including a MariaDB database service.

## Prerequisites
Before starting, ensure your environment meets these requirements:

### For Docker Setup (Recommended)
- **Docker** and **Docker Compose** installed and running
- Basic understanding of containerization concepts

### For Manual Installation Only
- Node.js version 20.19 or newer, or Node.js 22.12 or newer
- npm (comes bundled with Node.js)
- MariaDB server accessible from your host machine

You can verify your installation by running:
- `docker --version` (for Docker setup)
- `node --version` (for manual setup)
- `npm --version` (for manual setup)

If either command fails, install or update the required software from the official websites.

**Section sources**
- [README.md:5-8](file://README.md#L5-L8)

## Docker Setup (Recommended)

The recommended approach uses Docker Compose to manage all services including the backend, frontend, and MariaDB database.

### Quick Start
```bash
cp .env.example .env
docker compose up --build
```

This command starts three services:

| Service | Description | Host URL |
|---------|-------------|----------|
| `frontend` | Node 22 + Vite dev server | http://localhost:5173 |
| `backend` | Node 22 + Express API | http://localhost:3000 |
| `db` | MariaDB 11.4 database | localhost:3309 |

### How Docker Works
- Source code is mounted into containers for live reloading
- Backend uses Node's watch mode for automatic restarts
- Frontend uses polling watcher for file changes in Docker
- Database migrations run automatically when backend starts
- All services are interconnected through Docker networking

### Daily Development Commands
```bash
# View backend logs
docker compose logs -f backend

# Check database migration status
docker compose exec backend npm run db:status

# Access MariaDB directly
docker compose exec db mariadb -uapp -psecret app

# Stop all services
docker compose down

# Stop and delete database volumes
docker compose down -v
```

### Port Configuration
The default database port is `3309` instead of `3306` to avoid conflicts with local MariaDB installations. Configure ports via `.env` variables if needed.

**Section sources**
- [README.md:10-37](file://README.md#L10-L37)
- [docker-compose.yml:1-68](file://docker-compose.yml#L1-L68)

## Manual Installation

For environments where Docker is not available, you can install dependencies manually.

### Install Backend Dependencies
1. Open a terminal and navigate to the backend directory.
2. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run database migrations:
   ```bash
   npm run db:migrate
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```

Notes:
- The backend script uses Node's watch mode during development.
- The default backend port is 3000 unless overridden by an environment variable.
- Ensure MariaDB is running and accessible before starting the backend.

**Section sources**
- [README.md:39-51](file://README.md#L39-L51)
- [backend/package.json:6-12](file://backend/package.json#L6-L12)
- [backend/app.js:1-6](file://backend/app.js#L1-L6)

### Install Frontend Dependencies
1. Open a second terminal and navigate to the frontend directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```

Notes:
- The frontend runs on http://localhost:5173 by default.
- Requests to /api are proxied to the backend at http://localhost:3000.

**Section sources**
- [README.md:53-59](file://README.md#L53-L59)
- [frontend/package.json:6-11](file://frontend/package.json#L6-L11)

## Project Structure
The repository is organized into two main parts plus database management:
- backend: Express server that serves API endpoints and manages database connections
- frontend: React application served by Vite
- database: MariaDB service managed through Docker Compose

```mermaid
graph TB
subgraph "Docker Services"
subgraph "Backend Container"
B_pkg["package.json"]
B_app["app.js"]
B_db["Database Connection"]
end
subgraph "Frontend Container"
F_pkg["package.json"]
F_vite["vite.config.js"]
end
subgraph "Database Container"
DB_MariaDB["MariaDB 11.4"]
end
end
Client["Browser"] --> |HTTP GET /api/*| Backend["Express Server<br/>http://localhost:3000"]
Client --> |Serves UI| Frontend["Vite Dev Server<br/>http://localhost:5173"]
Frontend --> |Proxy /api| Backend
Backend --> |Connects| DB_MariaDB
```

**Diagram sources**
- [docker-compose.yml:23-46](file://docker-compose.yml#L23-L46)
- [docker-compose.yml:47-62](file://docker-compose.yml#L47-L62)
- [docker-compose.yml:4-22](file://docker-compose.yml#L4-L22)

**Section sources**
- [backend/package.json:1-21](file://backend/package.json#L1-L21)
- [frontend/package.json:1-24](file://frontend/package.json#L1-L24)

## Running the Application

### With Docker (Recommended)
Simply run:
```bash
docker compose up
```

All services will start automatically with proper dependency ordering. Wait for the message indicating the frontend is ready at http://localhost:5173.

### Manual Installation
Use two separate terminals to run both servers concurrently.

**Terminal 1 — Backend**
```bash
cd backend
cp .env.example .env
npm install
npm run db:migrate
npm run dev
```

**Terminal 2 — Frontend**
```bash
cd frontend
npm install
npm run dev
```

After both servers are running:
- Open http://localhost:5173 in your browser to view the React app.
- The frontend proxies API requests to the backend at http://localhost:3000.

**Section sources**
- [README.md:10-59](file://README.md#L10-L59)

## Vite Proxy Configuration
The frontend uses Vite's proxy to forward API calls to the backend.

### How it works
- When the React app makes a request to `/api/...`, Vite forwards it to the configured backend target.
- In Docker, the target is `http://backend:3000` (service name).
- On the host machine, the target is `http://localhost:3000`.
- This avoids CORS issues during development and keeps API paths simple in the frontend code.

### Key configuration points
- **Proxy target**: Configurable via `VITE_API_PROXY_TARGET` environment variable
- **Default target**: `http://localhost:3000`
- **Proxy path prefix**: `/api`
- **Polling mode**: Enabled in Docker via `VITE_USE_POLLING=true`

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
- [frontend/vite.config.js:4-21](file://frontend/vite.config.js#L4-L21)
- [backend/app.js:10-25](file://backend/app.js#L10-L25)

**Section sources**
- [frontend/vite.config.js:1-22](file://frontend/vite.config.js#L1-L22)

## Verification Steps
Confirm that all services are running correctly.

### Docker Environment
1. Check all services are running:
   ```bash
   docker compose ps
   ```
2. Test the backend health endpoint:
   ```bash
   curl http://localhost:3000/api/health
   ```
   Expected: `{"status":"ok"}`

3. Test database connectivity:
   ```bash
   curl http://localhost:3000/api/health/database
   ```
   Expected: `{"status":"ok","database":"connected"}`

4. Test the hello endpoint:
   ```bash
   curl http://localhost:3000/api/hello
   ```
   Expected: `{"message":"Halo dari Express!"}`

5. Open the frontend:
   - Visit http://localhost:5173
   - Ensure the page loads without errors

### Manual Installation
1. Check the backend health endpoint:
   ```bash
   curl http://localhost:3000/api/health
   ```
   Expected: a JSON object indicating status ok

2. Check the database health endpoint:
   ```bash
   curl http://localhost:3000/api/health/database
   ```
   Expected: a JSON object with database connection status

3. Check the hello endpoint:
   ```bash
   curl http://localhost:3000/api/hello
   ```
   Expected: a JSON object with a message

4. Open the frontend:
   - Visit http://localhost:5173
   - Ensure the page loads without errors

5. Verify API proxying from the frontend:
   - If the app calls `/api/hello`, confirm the response reaches the backend via the Vite proxy

**Section sources**
- [backend/app.js:10-25](file://backend/app.js#L10-L25)
- [frontend/vite.config.js:17-19](file://frontend/vite.config.js#L17-L19)

## Troubleshooting Guide

### Docker-Specific Issues

#### Docker Compose Not Found
- **Symptom**: Command `docker compose` not recognized
- **Resolution**: 
  - Ensure Docker Desktop is installed and running
  - Use `docker-compose` (with hyphen) for older versions
  - Update Docker to the latest version

#### Port Conflicts
- **Symptom**: Error stating ports are already in use
- **Resolution**:
  - Stop any processes using ports 3000, 5173, or 3309
  - Change ports in `.env` file using `BACKEND_FORWARD_PORT`, `FRONTEND_FORWARD_PORT`, or `MARIADB_FORWARD_PORT`
  - Restart services with `docker compose down` then `docker compose up`

#### Database Connection Issues
- **Symptom**: Backend cannot connect to database
- **Resolution**:
  - Check database service status: `docker compose ps`
  - Verify database credentials in `.env` file
  - Reset database: `docker compose down -v && docker compose up`

#### Container Build Failures
- **Symptom**: Errors during `docker compose build`
- **Resolution**:
  - Clear Docker cache: `docker builder prune -a`
  - Rebuild: `docker compose build --no-cache`
  - Check Docker daemon logs: `docker info`

### Manual Installation Issues

#### Port Conflict on the Backend (port 3000)
- **Symptom**: Error stating the port is already in use when starting the backend.
- **Resolution**:
  - Stop any process using port 3000.
  - Or change the backend port by setting PORT in backend/.env.
  - Restart the backend server.

#### Port Conflict on the Frontend (port 5173)
- **Symptom**: Error stating the port is already in use when starting Vite.
- **Resolution**:
  - Stop any process using port 5173.
  - Or configure Vite to use another port.

#### Dependency Installation Failures
- **Symptom**: npm install fails with network or permission errors.
- **Resolution**:
  - Ensure Node.js version is 20.19+ or 22.12+.
  - Clear npm cache and retry:
    ```bash
    npm cache clean --force
    rm -rf node_modules package-lock.json
    npm install
    ```
  - Try installing in each folder separately:
    ```bash
    cd backend && npm install
    cd ../frontend && npm install
    ```

#### Database Connection Issues (Manual)
- **Symptom**: Backend cannot connect to MariaDB
- **Resolution**:
  - Ensure MariaDB is running and accessible
  - Verify database credentials in backend/.env
  - Test connection: `mysql -h localhost -u app -p secret app`

#### Frontend Cannot Call Backend APIs
- **Symptom**: Network errors or CORS errors when calling /api endpoints.
- **Resolution**:
  - Confirm the backend is running on http://localhost:3000.
  - Confirm Vite proxy target is set to http://localhost:3000.
  - Check that the frontend is requesting /api paths.

#### Environment Variables Not Loaded
- **Symptom**: Backend does not read PORT or other env values.
- **Resolution**:
  - Ensure backend/.env exists and contains the desired variables.
  - Restart the backend after editing .env.

**Section sources**
- [README.md:39-61](file://README.md#L39-L61)
- [backend/app.js:1-6](file://backend/app.js#L1-L6)
- [frontend/vite.config.js:4-21](file://frontend/vite.config.js#L4-L21)

## Conclusion
You now have multiple options to run the full-stack starter application. **Docker-based setup** is recommended for its simplicity and consistency across different environments, providing a complete development stack with database management. **Manual installation** offers flexibility for environments where Docker is not suitable.

Choose the approach that best fits your development workflow. If you encounter issues, consult the troubleshooting section and verify ports, environment variables, dependency installations, and Docker service configurations. The application provides health check endpoints and database connectivity verification to help diagnose problems during setup.