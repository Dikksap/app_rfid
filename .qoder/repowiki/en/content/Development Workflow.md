# Development Workflow

<cite>
**Referenced Files in This Document**
- [docker-compose.yml](file://docker-compose.yml)
- [backend/Dockerfile](file://backend/Dockerfile)
- [frontend/Dockerfile](file://frontend/Dockerfile)
- [backend/.dockerignore](file://backend/.dockerignore)
- [frontend/.dockerignore](file://frontend/.dockerignore)
- [backend/app.js](file://backend/app.js)
- [backend/config/database.js](file://backend/config/database.js)
- [backend/package.json](file://backend/package.json)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [frontend/package.json](file://frontend/package.json)
- [README.md](file://README.md)
</cite>

## Update Summary
**Changes Made**
- Complete overhaul to Docker-based development environment using docker-compose.yml
- Added MariaDB service with proper health checks and data persistence
- Updated backend to use Sequelize ORM with MariaDB database connectivity
- Enhanced frontend Vite configuration for Docker compatibility with polling watcher
- Added containerized development setup with hot reloading and service dependencies
- Updated troubleshooting guide to focus on Docker-specific issues

## Table of Contents
1. [Introduction](#introduction)
2. [Docker-Based Architecture](#docker-based-architecture)
3. [Service Configuration](#service-configuration)
4. [Development Environment Setup](#development-environment-setup)
5. [Hot Reloading and File Watching](#hot-reloading-and-file-watching)
6. [Database Management](#database-management)
7. [Environment Variables and Configuration](#environment-variables-and-configuration)
8. [Development Commands and Workflows](#development-commands-and-workflows)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Conclusion](#conclusion)

## Introduction
This document explains the Docker-based development workflow for a full-stack JavaScript application with an Express backend, React frontend built with Vite, and MariaDB database. The development environment is orchestrated using Docker Compose, providing containerized services with hot reloading, proper service dependencies, and persistent database storage. It covers how to run the multi-container development environment, service communication patterns, debugging techniques, build processes, and deployment considerations.

## Docker-Based Architecture
The development architecture uses three interconnected Docker services:
- **MariaDB**: Database service running MariaDB 11.4 with persistent data storage
- **Backend**: Express server with Node.js 22, serving REST endpoints under /api
- **Frontend**: React application served by Vite dev server with API proxying

```mermaid
graph TB
subgraph "Docker Network"
DB["MariaDB Service<br/>Port 3306 (internal)<br/>Volume: mariadb_data"]
BE["Backend Service<br/>Node 22 + Express<br/>Port 3000"]
FE["Frontend Service<br/>Node 22 + Vite<br/>Port 5173"]
end
Host["Host Machine"] --> FE
Host --> BE
Host --> DB
FE -- "Vite Proxy '/api' -> http://backend:3000" --> BE
BE -- "Sequelize ORM" --> DB
subgraph "Host Ports"
FE_PORT["localhost:5173"]
BE_PORT["localhost:3000"]
DB_PORT["localhost:3309"]
end
FE -.-> FE_PORT
BE -.-> BE_PORT
DB -.-> DB_PORT
```

**Diagram sources**
- [docker-compose.yml:3-63](file://docker-compose.yml#L3-L63)
- [backend/app.js:1-32](file://backend/app.js#L1-L32)
- [frontend/vite.config.js:4-21](file://frontend/vite.config.js#L4-L21)

**Section sources**
- [docker-compose.yml:1-68](file://docker-compose.yml#L1-L68)
- [README.md:10-37](file://README.md#L10-L37)

## Service Configuration

### MariaDB Service
The database service provides a fully configured MariaDB instance with:
- Health checks to ensure database readiness before other services start
- Persistent volume storage for database data
- Configurable port forwarding (default: 3309)
- Environment-based configuration for database credentials

### Backend Service
The backend service runs Express with:
- Automatic dependency installation and database migration on startup
- Volume mounting for hot reloading during development
- Proper service dependency on healthy database connection
- Environment variables for database connectivity

### Frontend Service
The frontend service runs Vite with:
- Polling file watcher for Docker compatibility
- Dynamic API proxy target configuration
- Volume mounting for real-time code changes
- Dependency on backend service availability

```mermaid
flowchart TD
Start(["docker compose up"]) --> Build["Build containers"]
Build --> StartDB["Start MariaDB service"]
StartDB --> HealthCheck{"Database healthy?"}
HealthCheck --> |No| WaitDB["Wait for database health check"]
HealthCheck --> |Yes| StartBE["Start Backend service"]
StartBE --> MigrateDB["Run database migrations"]
MigrateDB --> StartFE["Start Frontend service"]
StartFE --> Ready(["Development environment ready"])
```

**Diagram sources**
- [docker-compose.yml:23-46](file://docker-compose.yml#L23-L46)
- [docker-compose.yml:47-62](file://docker-compose.yml#L47-L62)

**Section sources**
- [docker-compose.yml:4-21](file://docker-compose.yml#L4-L21)
- [docker-compose.yml:23-46](file://docker-compose.yml#L23-L46)
- [docker-compose.yml:47-62](file://docker-compose.yml#L47-L62)

## Development Environment Setup

### Prerequisites
- Docker Desktop or Docker Engine with Docker Compose support
- Git for cloning the repository

### Quick Start
```bash
# Clone the repository
git clone <repository-url>
cd app

# Copy environment template and configure if needed
cp .env.example .env

# Start all services
docker compose up --build
```

### Service URLs
Once all services are running:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Database**: localhost:3309 (for direct database access)

**Section sources**
- [README.md:10-25](file://README.md#L10-L25)

## Hot Reloading and File Watching

### Backend Hot Reloading
The backend uses `node --watch` for automatic restart when source files change:
- Source code is mounted as a volume from host to container
- Changes to backend files trigger immediate server restart
- Database migrations run automatically on service startup

### Frontend Hot Module Replacement
The frontend uses Vite's HMR with Docker-specific optimizations:
- File watching uses polling mode for Docker compatibility
- Source code is mounted as a volume for real-time updates
- React components update instantly without full page reload

```mermaid
sequenceDiagram
participant Host as "Host Machine"
participant Container as "Container"
participant Watcher as "File Watcher"
participant Server as "Dev Server"
Host->>Container : Mount source code volume
Host->>Watcher : Modify source file
Watcher->>Server : Detect file change
Server->>Server : Process changes (HMR/Restart)
Server-->>Host : Update reflected immediately
```

**Diagram sources**
- [docker-compose.yml:38-40](file://docker-compose.yml#L38-L40)
- [docker-compose.yml:56-58](file://docker-compose.yml#L56-L58)
- [backend/package.json:7](file://backend/package.json#L7)
- [frontend/vite.config.js:14-16](file://frontend/vite.config.js#L14-L16)

**Section sources**
- [backend/package.json:7](file://backend/package.json#L7)
- [frontend/vite.config.js:14-16](file://frontend/vite.config.js#L14-L16)
- [docker-compose.yml:38-40](file://docker-compose.yml#L38-L40)
- [docker-compose.yml:56-58](file://docker-compose.yml#L56-L58)

## Database Management

### Database Connection
The backend uses Sequelize ORM with MariaDB dialect:
- Automatic retry logic for database connections during startup
- Connection pooling for optimal performance
- Environment-based configuration for different environments

### Database Operations
```bash
# Check database migration status
docker compose exec backend npm run db:status

# Run pending migrations
docker compose exec backend npm run db:migrate

# Rollback last migration batch
docker compose exec backend npm run db:rollback

# Access database directly
docker compose exec db mariadb -uapp -psecret app
```

### Database Health Check
The backend provides a dedicated endpoint for database connectivity monitoring:
- GET `/api/health/database` returns connection status
- Returns detailed error information if connection fails
- Useful for health checks and monitoring

**Section sources**
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)
- [backend/app.js:14-21](file://backend/app.js#L14-L21)
- [README.md:71-90](file://README.md#L71-L90)

## Environment Variables and Configuration

### Docker Compose Variables
Key environment variables controlled via docker-compose.yml:
- `MARIADB_FORWARD_PORT`: Port mapping for database access (default: 3309)
- `BACKEND_FORWARD_PORT`: Port mapping for backend API (default: 3000)
- `FRONTEND_FORWARD_PORT`: Port mapping for frontend (default: 5173)
- `VITE_API_PROXY_TARGET`: Backend URL for API proxying
- `VITE_USE_POLLING`: Enable polling file watcher for Docker

### Database Configuration
Database connection parameters:
- `DB_HOST`: Database hostname (uses Docker service name 'db')
- `DB_PORT`: Database port (3306 internal)
- `DB_NAME`, `DB_USER`, `DB_PASSWORD`: Database credentials
- `DB_LOG`: Enable SQL query logging

```mermaid
flowchart TD
EnvVars["Environment Variables"] --> DBConfig["Database Configuration"]
EnvVars --> APIServer["API Server Config"]
EnvVars --> FrontendConfig["Frontend Configuration"]
DBConfig --> DBConnection["Sequelize Connection"]
APIServer --> ExpressApp["Express App"]
FrontendConfig --> ViteServer["Vite Dev Server"]
```

**Diagram sources**
- [docker-compose.yml:29-37](file://docker-compose.yml#L29-L37)
- [docker-compose.yml:53-55](file://docker-compose.yml#L53-L55)
- [backend/config/database.js:4-26](file://backend/config/database.js#L4-L26)

**Section sources**
- [docker-compose.yml:29-37](file://docker-compose.yml#L29-L37)
- [docker-compose.yml:53-55](file://docker-compose.yml#L53-L55)
- [backend/config/database.js:4-26](file://backend/config/database.js#L4-L26)
- [frontend/vite.config.js:4-5](file://frontend/vite.config.js#L4-L5)

## Development Commands and Workflows

### Daily Development Commands
```bash
# View logs for specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db

# Execute commands inside containers
docker compose exec backend npm run db:status
docker compose exec db mariadb -uapp -psecret app

# Stop all services
docker compose down

# Stop and remove volumes (wipes database)
docker compose down -v

# Rebuild containers after Dockerfile changes
docker compose up --build
```

### Development Workflow
1. **Start Environment**: `docker compose up --build`
2. **Develop Backend**: Edit files in `backend/` directory
3. **Develop Frontend**: Edit files in `frontend/` directory
4. **Database Changes**: Create migrations in `backend/database/migrations/`
5. **Monitor Logs**: Use `docker compose logs -f` for real-time output

**Section sources**
- [README.md:27-37](file://README.md#L27-L37)

## Troubleshooting Guide

### Common Docker Issues

#### Port Conflicts
If default ports are already in use:
```bash
# Set custom ports in .env file
MARIADB_FORWARD_PORT=3310
BACKEND_FORWARD_PORT=3001
FRONTEND_FORWARD_PORT=5174

# Restart services
docker compose down
docker compose up
```

#### Database Connection Issues
- Verify database service is healthy: `docker compose ps`
- Check database logs: `docker compose logs db`
- Test connection: `curl http://localhost:3000/api/health/database`

#### Hot Reloading Not Working
- Ensure volumes are properly mounted: `docker compose inspect backend | grep -A 10 Mounts`
- Check file permissions if on Linux/Mac
- Verify polling is enabled for frontend: `VITE_USE_POLLING=true`

#### Service Startup Order
- Services start in dependency order (db → backend → frontend)
- Database health checks prevent premature backend startup
- Check service status: `docker compose ps`

#### Container Resource Issues
- Increase Docker memory allocation if builds fail
- Monitor resource usage: `docker stats`
- Clean unused images: `docker image prune`

### Debugging Techniques

#### Backend Debugging
```bash
# Access backend container shell
docker compose exec backend sh

# View backend logs in real-time
docker compose logs -f backend

# Check database connection
docker compose exec backend npm run db:status
```

#### Frontend Debugging
```bash
# Access frontend container shell
docker compose exec frontend sh

# View frontend logs
docker compose logs -f frontend

# Check network connectivity
docker compose exec frontend curl http://backend:3000/api/health
```

#### Database Debugging
```bash
# Access database directly
docker compose exec db mariadb -uapp -psecret app

# Check database status
docker compose exec db mysqladmin -uapp -psecret ping

# View database logs
docker compose logs db
```

**Section sources**
- [docker-compose.yml:16-21](file://docker-compose.yml#L16-L21)
- [docker-compose.yml:43-45](file://docker-compose.yml#L43-L45)
- [backend/config/database.js:28-45](file://backend/config/database.js#L28-L45)

## Conclusion
You now have a comprehensive understanding of the Docker-based development environment. The containerized setup provides isolated, reproducible development environments with hot reloading, proper service dependencies, and persistent database storage. The Docker Compose orchestration handles service management, networking, and volume persistence automatically. Use the provided commands and troubleshooting guide to efficiently develop your full-stack application while maintaining clean separation between services and easy debugging capabilities.