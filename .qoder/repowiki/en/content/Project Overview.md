# Project Overview

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [docker-compose.yml](file://docker-compose.yml)
- [backend/package.json](file://backend/package.json)
- [backend/app.js](file://backend/app.js)
- [backend/config/database.js](file://backend/config/database.js)
- [backend/scripts/migrate.js](file://backend/scripts/migrate.js)
- [backend/Dockerfile](file://backend/Dockerfile)
- [frontend/package.json](file://frontend/package.json)
- [frontend/Dockerfile](file://frontend/Dockerfile)
</cite>

## Update Summary
**Changes Made**
- Updated Introduction to reflect containerized microservices architecture with MariaDB integration
- Enhanced Project Structure section to include Docker Compose services and database components
- Added new Containerized Microservices Architecture section
- Updated Core Components to include database connectivity and migration system
- Revised Architecture Overview to show complete microservices topology
- Added Database Integration section with Sequelize ORM and Umzug migrations
- Updated Dependency Analysis to include database-related packages
- Enhanced Troubleshooting Guide with container-specific issues

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Containerized Microservices Architecture](#containerized-microservices-architecture)
4. [Core Components](#core-components)
5. [Architecture Overview](#architecture-overview)
6. [Database Integration](#database-integration)
7. [Detailed Component Analysis](#detailed-component-analysis)
8. [Dependency Analysis](#dependency-analysis)
9. [Performance Considerations](#performance-considerations)
10. [Troubleshooting Guide](#troubleshooting-guide)
11. [Conclusion](#conclusion)

## Introduction
This project is a modern full-stack JavaScript starter application featuring a containerized microservices architecture that combines an Express backend with a React frontend built using Vite. The application demonstrates contemporary development patterns with clear separation of concerns, including database integration with MariaDB through Sequelize ORM and automated migrations using Umzug.

The stack includes Node.js, Express, React, Vite, MariaDB, and Docker Compose, enabling developers to run a complete production-like environment locally with hot-reloading capabilities for both frontend and backend services. The containerized approach ensures consistency across development, testing, and deployment environments while maintaining the simplicity needed for rapid prototyping and learning.

**Section sources**
- [README.md:1-127](file://README.md#L1-L127)
- [docker-compose.yml:1-68](file://docker-compose.yml#L1-L68)

## Project Structure
The workspace follows a modern monorepo structure with clear separation between services:

- `backend/`: Contains the Express server, database configuration, migrations, and models
- `frontend/`: Contains the React application, Vite build tooling, and source components
- `docker-compose.yml`: Orchestrates all services including MariaDB database
- Root-level configuration files for development workflow

```mermaid
graph TB
Root["Repository Root"] --> Backend["backend/"]
Root --> Frontend["frontend/"]
Root --> Compose["docker-compose.yml"]
subgraph "Backend Service"
BApp["app.js"]
BConfig["config/database.js"]
BMigrations["database/migrations/"]
BModels["models/"]
BScrips["scripts/migrate.js"]
BDocker["Dockerfile"]
end
subgraph "Frontend Service"
FMain["src/main.jsx"]
FApp["src/App.jsx"]
FDocker["Dockerfile"]
end
subgraph "Database Service"
DBMaria["MariaDB 11.4"]
DBData["Persistent Volume"]
end
Backend --> BApp
Backend --> BConfig
Backend --> BMigrations
Backend --> BModels
Backend --> BScrips
Backend --> BDocker
Frontend --> FMain
Frontend --> FApp
Frontend --> FDocker
Compose --> DBMaria
DBMaria --> DBData
```

**Diagram sources**
- [docker-compose.yml:3-68](file://docker-compose.yml#L3-L68)
- [backend/app.js:1-32](file://backend/app.js#L1-L32)
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)
- [backend/scripts/migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)

**Section sources**
- [README.md:10-61](file://README.md#L10-L61)
- [docker-compose.yml:1-68](file://docker-compose.yml#L1-L68)

## Containerized Microservices Architecture
The application implements a containerized microservices architecture where each service runs in its own isolated container with dedicated resources and networking.

### Services Overview
| Service | Technology | Port | Purpose |
|---------|------------|------|---------|
| `frontend` | Node 22 + Vite dev server | 5173 | React SPA with hot reloading |
| `backend` | Node 22 + Express | 3000 | REST API with database connectivity |
| `db` | MariaDB 11.4 | 3306 (forwarded to 3309) | Relational database with persistent storage |

### Container Orchestration
Docker Compose manages service dependencies, networking, and data persistence:

- **Service Dependencies**: Frontend depends on backend, backend depends on healthy database
- **Volume Management**: Persistent storage for MariaDB data and node_modules caching
- **Health Checks**: Database health monitoring ensures proper startup sequence
- **Environment Configuration**: Centralized environment variables for consistent configuration

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Compose as "Docker Compose"
participant DB as "MariaDB Container"
participant BE as "Backend Container"
participant FE as "Frontend Container"
Dev->>Compose : docker compose up --build
Compose->>DB : Start MariaDB container
DB-->>Compose : Health check passes
Compose->>BE : Start Backend with DB connection
BE->>DB : Connect to database
DB-->>BE : Connection established
Compose->>FE : Start Frontend with proxy config
FE->>BE : Proxy /api requests
BE-->>FE : JSON responses
FE-->>Dev : React application
```

**Diagram sources**
- [docker-compose.yml:3-68](file://docker-compose.yml#L3-L68)

**Section sources**
- [README.md:10-37](file://README.md#L10-L37)
- [docker-compose.yml:1-68](file://docker-compose.yml#L1-L68)

## Core Components

### Backend Service (Express + MariaDB)
A production-ready Express server with comprehensive database integration:

- **API Endpoints**: Health checks, database connectivity status, and sample endpoints
- **Database Layer**: Sequelize ORM with MariaDB dialect and connection pooling
- **Migration System**: Automated schema management with Umzug
- **Container Optimization**: Alpine-based images with development mode support

### Frontend Service (React + Vite)
A modern single-page application with development-time optimizations:

- **Hot Reloading**: Instant feedback during development with file watching
- **API Proxying**: Seamless communication with backend during development
- **Build Optimization**: Production-ready builds with code splitting

### Database Service (MariaDB)
A robust relational database with persistent storage:

- **Version Control**: MariaDB 11.4 with health checking
- **Data Persistence**: Named volumes for data durability
- **Connection Pooling**: Optimized for concurrent connections
- **Security**: Configurable user credentials and root access

**Section sources**
- [backend/app.js:1-32](file://backend/app.js#L1-L32)
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)
- [backend/scripts/migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)
- [frontend/package.json:1-24](file://frontend/package.json#L1-L24)

## Architecture Overview
The application follows a modern microservices pattern with clear service boundaries and containerized deployment:

```mermaid
graph TB
Client["Browser"] --> FE["Frontend Service<br/>Vite Dev Server:5173"]
FE --> BE["Backend Service<br/>Express API:3000"]
BE --> DB["Database Service<br/>MariaDB:3306"]
subgraph "Development Workflow"
FEProxy["Vite Proxy<br/>/api -> localhost:3000"]
HotReload["File Watching<br/>Auto-reload"]
end
subgraph "Production Ready"
Build["Vite Build<br/>Static Assets"]
Nginx["Web Server<br/>Serve Static"]
end
Client --> FEProxy
FEProxy --> FE
FE --> BE
BE --> DB
```

### Communication Patterns
- **Frontend-to-Backend**: HTTP REST API calls via Vite proxy in development
- **Backend-to-Database**: Sequelize ORM with connection pooling and retry logic
- **Service Discovery**: Docker Compose internal DNS for inter-service communication

**Diagram sources**
- [frontend/vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)
- [backend/config/database.js:4-26](file://backend/config/database.js#L4-L26)

**Section sources**
- [README.md:63-69](file://README.md#L63-L69)
- [docker-compose.yml:23-62](file://docker-compose.yml#L23-L62)

## Database Integration
The application implements a robust database layer using Sequelize ORM with MariaDB, providing type safety, query building, and migration management.

### Database Configuration
Sequelize is configured with production-ready settings including connection pooling, timezone handling, and character set optimization:

- **Connection Pooling**: Configured pool size for optimal performance
- **Character Encoding**: UTF-8 Unicode collation for internationalization
- **Timezone Handling**: UTC-based timestamps with configurable timezone
- **Retry Logic**: Automatic reconnection with exponential backoff

### Migration System
Umzug provides version-controlled database schema management:

- **Automated Migrations**: Run automatically on backend startup
- **Rollback Support**: Ability to revert schema changes
- **Status Tracking**: Monitor migration execution state
- **Type Safety**: TypeScript-friendly migration definitions

```mermaid
flowchart TD
AppStart["Application Start"] --> ConnectDB["Connect to MariaDB"]
ConnectDB --> CheckMigrations["Check Migration Status"]
CheckMigrations --> HasPending{"Pending Migrations?"}
HasPending --> |Yes| RunMigrations["Execute Pending Migrations"]
HasPending --> |No| Ready["Application Ready"]
RunMigrations --> Ready
ConnectDB --> Error{"Connection Failed?"}
Error --> |Yes| Retry["Retry Connection"]
Retry --> ConnectDB
Error --> |No| CheckMigrations
```

**Diagram sources**
- [backend/config/database.js:28-45](file://backend/config/database.js#L28-L45)
- [backend/scripts/migrate.js:6-11](file://backend/scripts/migrate.js#L6-L11)

**Section sources**
- [README.md:71-127](file://README.md#L71-L127)
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)
- [backend/scripts/migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)

## Detailed Component Analysis

### Backend: Express Server with Database Integration
Responsibilities:
- Initialize Express application with JSON middleware
- Configure and connect to MariaDB database
- Provide health check endpoints for monitoring
- Handle API routing and request processing
- Manage database migrations on startup

```mermaid
flowchart TD
Start(["Server Start"]) --> LoadEnv["Load Environment Variables"]
LoadEnv --> InitExpress["Initialize Express App"]
InitExpress --> SetupMiddleware["Setup JSON Middleware"]
SetupMiddleware --> ConnectDB["Connect to Database"]
ConnectDB --> RegisterRoutes["Register API Routes"]
RegisterRoutes --> StartListening["Listen on Port"]
StartListening --> Ready(["Ready to Serve Requests"])
```

**Diagram sources**
- [backend/app.js:1-32](file://backend/app.js#L1-L32)
- [backend/config/database.js:28-45](file://backend/config/database.js#L28-L45)

**Section sources**
- [backend/app.js:1-32](file://backend/app.js#L1-L32)
- [backend/package.json:1-21](file://backend/package.json#L1-L21)

### Frontend: React Application with Development Tools
Responsibilities:
- Mount React application into DOM
- Provide development-time API proxying
- Handle component lifecycle and state management
- Optimize build process for production deployment

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant App as "React App"
participant Proxy as "API Proxy"
participant Backend as "Express API"
Browser->>Vite : Request index.html
Vite-->>Browser : Serve HTML + JS bundle
Browser->>App : Initialize React app
App->>Proxy : GET /api/hello
Proxy->>Backend : Forward to localhost : 3000
Backend-->>Proxy : JSON response
Proxy-->>App : JSON response
App-->>Browser : Update UI state
```

**Diagram sources**
- [frontend/src/main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [frontend/src/App.jsx:1-72](file://frontend/src/App.jsx#L1-L72)

**Section sources**
- [frontend/package.json:1-24](file://frontend/package.json#L1-L24)

### Database Migration System
Responsibilities:
- Execute database schema migrations
- Track migration history and status
- Provide rollback capabilities
- Ensure database consistency across environments

```mermaid
flowchart TD
Command["Migration Command"] --> ParseArgs["Parse Arguments"]
ParseArgs --> InitUmzug["Initialize Umzug"]
InitUmzug --> FindMigrations["Find Migration Files"]
FindMigrations --> ExecuteCommand{"Command Type"}
ExecuteCommand --> |up| ApplyMigrations["Apply Pending Migrations"]
ExecuteCommand --> |down| RollbackMigration["Rollback Last Migration"]
ExecuteCommand --> |status| ShowStatus["Display Migration Status"]
ApplyMigrations --> CloseDB["Close Database Connection"]
RollbackMigration --> CloseDB
ShowStatus --> CloseDB
CloseDB --> Exit["Exit Process"]
```

**Diagram sources**
- [backend/scripts/migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)

**Section sources**
- [backend/scripts/migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)

## Dependency Analysis
The project uses modern, well-maintained dependencies optimized for both development and production environments.

### Backend Dependencies
- **express**: Web framework for routing and middleware
- **sequelize**: ORM for database abstraction and query building
- **mariadb**: Native MariaDB driver for optimal performance
- **umzug**: Migration management system for schema versioning
- **dotenv**: Environment variable management

### Frontend Dependencies
- **react**: Modern UI library with hooks and concurrent features
- **react-dom**: DOM bindings for React applications
- **vite**: Next-generation build tool with instant HMR
- **@vitejs/plugin-react**: Official React plugin for Vite
- **oxlint**: Fast linting tool for code quality

```mermaid
graph LR
subgraph "Backend Stack"
E["express"]
S["sequelize"]
M["mariadb"]
U["umzug"]
D["dotenv"]
end
subgraph "Frontend Stack"
R["react"]
RD["react-dom"]
V["vite"]
RP["@vitejs/plugin-react"]
OL["oxlint"]
end
App["app.js"] --> E
App --> S
S --> M
Scripts["migrate.js"] --> U
Scripts --> S
Main["main.jsx"] --> R
Main --> RD
ViteCfg["vite.config.js"] --> RP
ViteCfg --> V
```

**Diagram sources**
- [backend/package.json:13-19](file://backend/package.json#L13-L19)
- [frontend/package.json:12-22](file://frontend/package.json#L12-L22)

**Section sources**
- [backend/package.json:1-21](file://backend/package.json#L1-L21)
- [frontend/package.json:1-24](file://frontend/package.json#L1-L24)

## Performance Considerations
### Development Performance
- **Hot Module Replacement**: Instant updates without full page reloads
- **File Watching**: Efficient change detection for rapid iteration
- **Development Servers**: Optimized for speed over production readiness
- **Container Optimization**: Alpine Linux base images for smaller footprints

### Production Readiness
- **Connection Pooling**: Optimized database connections for high concurrency
- **Static Asset Caching**: Built assets served efficiently in production
- **Resource Limits**: Container resource constraints prevent runaway processes
- **Health Monitoring**: Built-in health checks for service orchestration

### Scalability Considerations
- **Horizontal Scaling**: Stateless services can be easily scaled horizontally
- **Database Scaling**: MariaDB supports replication and clustering
- **Caching Strategy**: Ready for Redis or other caching layers
- **Load Balancing**: Container orchestration supports load balancing

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
### Container Issues
- **Service Not Starting**: Check Docker logs with `docker compose logs -f <service>`
- **Port Conflicts**: Modify port mappings in `.env` file for conflicting ports
- **Database Connection Failures**: Verify MariaDB health check and network connectivity
- **Volume Permission Issues**: Ensure proper file permissions for mounted directories

### Database Connectivity
- **Connection Timeouts**: Increase retry attempts or adjust connection pool settings
- **Authentication Failures**: Verify database credentials in environment variables
- **Migration Errors**: Check migration file syntax and database compatibility
- **Performance Issues**: Monitor connection pool usage and optimize queries

### Development Workflow
- **Hot Reload Not Working**: Ensure file watching is enabled and permissions are correct
- **API Proxy Issues**: Verify Vite proxy configuration matches backend service name
- **Build Failures**: Clear node_modules and reinstall dependencies
- **Memory Issues**: Adjust container memory limits in Docker Compose

### Common Commands
```bash
# View service logs
docker compose logs -f backend
docker compose logs -f db

# Access database directly
docker compose exec db mariadb -uapp -psecret app

# Check migration status
docker compose exec backend npm run db:status

# Restart specific service
docker compose restart backend
```

**Section sources**
- [README.md:27-37](file://README.md#L27-L37)
- [docker-compose.yml:16-21](file://docker-compose.yml#L16-L21)

## Conclusion
This starter kit represents a modern approach to full-stack JavaScript development, combining containerized microservices architecture with proven technologies. The separation of concerns between frontend, backend, and database services enables independent scaling, testing, and deployment while maintaining development simplicity through Docker Compose orchestration.

The integration of MariaDB with Sequelize ORM and Umzug migrations provides a robust foundation for data-driven applications, while the containerized approach ensures consistency across development, staging, and production environments. Beginners benefit from the clear separation of concerns and comprehensive documentation, while experienced developers gain a production-ready template that can be extended with additional services, authentication, caching layers, and monitoring tools.

The architecture supports modern development practices including continuous integration, automated testing, and blue-green deployments, making it suitable for both learning purposes and production applications.