# Backend Architecture

<cite>
**Referenced Files in This Document**
- [app.js](file://backend/app.js)
- [package.json](file://backend/package.json)
- [database.js](file://backend/config/database.js)
- [migrate.js](file://backend/scripts/migrate.js)
</cite>

## Update Summary
**Changes Made**
- Added comprehensive database layer with Sequelize ORM configuration
- Implemented connection pooling with configurable pool settings
- Enhanced health check endpoints including database connectivity checks
- Integrated Umzug migration system for schema version control
- Updated server initialization to include database connection management
- Added database environment variable configuration

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Database Layer Architecture](#database-layer-architecture)
7. [Migration System](#migration-system)
8. [Dependency Analysis](#dependency-analysis)
9. [Performance Considerations](#performance-considerations)
10. [Troubleshooting Guide](#troubleshooting-guide)
11. [Conclusion](#conclusion)

## Introduction
This document describes the Express.js backend architecture with comprehensive database integration using Sequelize ORM. The application includes server initialization, middleware configuration (including JSON parsing), route definitions, environment variable usage via dotenv, request handling flow, error handling strategies, database connection management, and schema migration capabilities. It also provides guidance on scalability and extension points for adding new endpoints.

## Project Structure
The backend is a Node.js application using Express 5 with ES modules and comprehensive database integration. The entry point is app.js, which initializes the Express application, configures middleware, defines routes, manages database connections, and starts the HTTP server. Dependencies are declared in package.json including database-related packages.

```mermaid
graph TB
A["backend/app.js"] --> B["Express App Instance"]
A --> C["Middleware: express.json()"]
A --> D["Route: GET /api/health"]
A --> E["Route: GET /api/health/database"]
A --> F["Route: GET /api/hello"]
A --> G["Database Connection Manager"]
H["backend/config/database.js"] --> I["Sequelize Configuration"]
H --> J["Connection Pool Settings"]
H --> K["Database Connection Functions"]
L["backend/scripts/migrate.js"] --> M["Umzug Migration System"]
N["backend/package.json"] --> O["Dependencies: express, dotenv, sequelize, mariadb, umzug"]
N --> P["Scripts: dev, start, db:migrate, db:rollback, db:status"]
```

**Diagram sources**
- [app.js:1-32](file://backend/app.js#L1-L32)
- [database.js:1-50](file://backend/config/database.js#L1-L50)
- [migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)
- [package.json:1-21](file://backend/package.json#L1-L21)

**Section sources**
- [app.js:1-32](file://backend/app.js#L1-L32)
- [package.json:1-21](file://backend/package.json#L1-L21)

## Core Components
- **Server Initialization**: Creates an Express application instance and reads the port from environment variables with a fallback default.
- **Database Integration**: Initializes Sequelize ORM with MariaDB dialect, connection pooling, and retry logic for database connectivity.
- **Middleware Configuration**: Enables JSON body parsing globally using express.json().
- **Enhanced Route Definitions**: Implements three GET endpoints:
  - /api/health returns a simple status object.
  - /api/health/database performs database connectivity checks with detailed status information.
  - /api/hello returns a greeting message.
- **Environment Variables**: Uses dotenv to load .env values at startup; PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_LOG, and DB_TIMEZONE are supported.
- **Lifecycle Management**: Starts database connections before listening on the configured port and logs the running URL.

Key implementation references:
- Server creation and port resolution: [app.js:5-6](file://backend/app.js#L5-L6)
- Database import and connection: [app.js:3](file://backend/app.js#L3), [app.js:27](file://backend/app.js#L27)
- JSON middleware setup: [app.js:8](file://backend/app.js#L8)
- Health endpoint: [app.js:10-12](file://backend/app.js#L10-L12)
- Database health endpoint: [app.js:14-21](file://backend/app.js#L14-L21)
- Hello endpoint: [app.js:23-25](file://backend/app.js#L23-L25)
- Server listen and logging: [app.js:29-31](file://backend/app.js#L29-L31)
- dotenv import: [app.js:1](file://backend/app.js#L1)

**Section sources**
- [app.js:1-32](file://backend/app.js#L1-L32)

## Architecture Overview
The backend follows a comprehensive request-response pattern with integrated database management:
- On startup, dotenv loads environment variables.
- Express is initialized and JSON parsing middleware is registered.
- Database connection is established with retry logic before starting the server.
- Routes are defined for health checks (including database connectivity) and a hello response.
- The server listens on the configured port and responds to incoming requests.

```mermaid
sequenceDiagram
participant Client as "HTTP Client"
participant App as "Express App"
participant JSONMW as "express.json()"
participant Health as "GET /api/health"
participant DBHealth as "GET /api/health/database"
participant Hello as "GET /api/hello"
participant DBConn as "Database Connection"
Note over App : Startup Sequence
App->>App : Load dotenv/config
App->>App : Create Express instance
App->>App : Register JSON middleware
App->>DBConn : Initialize Sequelize connection
DBConn-->>App : Connection established
App->>Health : Define route
App->>DBHealth : Define route
App->>Hello : Define route
App->>App : Listen on PORT
Note over Client,App : Request Flow
Client->>App : GET /api/health
App->>JSONMW : Parse JSON bodies (if any)
JSONMW-->>App : Continue
App->>Health : Handle request
Health-->>Client : { status : "ok" }
Client->>App : GET /api/health/database
App->>JSONMW : Parse JSON bodies (if any)
JSONMW-->>App : Continue
App->>DBHealth : Handle request
DBHealth->>DBConn : Test database connection
DBConn-->>DBHealth : Connection status
DBHealth-->>Client : { status : "ok", database : "connected" }
Client->>App : GET /api/hello
App->>JSONMW : Parse JSON bodies (if any)
JSONMW-->>App : Continue
App->>Hello : Handle request
Hello-->>Client : { message : "Halo dari Express!" }
```

**Diagram sources**
- [app.js:1-32](file://backend/app.js#L1-L32)
- [database.js:28-45](file://backend/config/database.js#L28-L45)

## Detailed Component Analysis

### Server Initialization and Environment Configuration
- The application imports dotenv to load environment variables before creating the Express app.
- The Express app instance is created and the port is resolved from process.env.PORT with a default fallback.
- Database connection is established using the connectDatabase function before starting the server.
- The server starts listening on the resolved port and logs the local URL.

References:
- dotenv import and environment loading: [app.js:1](file://backend/app.js#L1)
- Port resolution: [app.js:6](file://backend/app.js#L6)
- Database connection: [app.js:27](file://backend/app.js#L27)
- Server listen and log: [app.js:29-31](file://backend/app.js#L29-L31)

**Section sources**
- [app.js:1-6](file://backend/app.js#L1-L6)
- [app.js:27-31](file://backend/app.js#L27-L31)

### Middleware Configuration (JSON Parsing)
- Global JSON body parsing is enabled via express.json(), allowing clients to send JSON payloads that will be parsed into req.body.

Reference:
- JSON middleware registration: [app.js:8](file://backend/app.js#L8)

**Section sources**
- [app.js:8](file://backend/app.js#L8)

### Route Definition Patterns
- Three GET routes are defined directly in the entry file:
  - /api/health returns a JSON object indicating service status.
  - /api/health/database performs database connectivity checks and returns detailed status information.
  - /api/hello returns a JSON object with a greeting message.
- Responses are structured as JSON objects using response.json().
- Database health endpoint includes error handling with appropriate HTTP status codes.

References:
- Health route definition and response structure: [app.js:10-12](file://backend/app.js#L10-L12)
- Database health route with error handling: [app.js:14-21](file://backend/app.js#L14-L21)
- Hello route definition and response structure: [app.js:23-25](file://backend/app.js#L23-L25)

```mermaid
flowchart TD
Start(["Incoming Request"]) --> CheckPath{"Path matches?"}
CheckPath --> |/api/health| Health["Return JSON { status: 'ok' }"]
CheckPath --> |/api/health/database| DBHealth["Test DB Connection<br/>Return detailed status"]
CheckPath --> |/api/hello| Hello["Return JSON { message: 'Halo dari Express!' }"]
CheckPath --> |Other| NotFound["No matching route<br/>Express handles 404 by default"]
```

**Diagram sources**
- [app.js:10-25](file://backend/app.js#L10-L25)

**Section sources**
- [app.js:10-25](file://backend/app.js#L10-L25)

### Express Server Lifecycle
- Startup sequence:
  1. dotenv/config loads environment variables.
  2. Express app instance is created.
  3. JSON middleware is registered.
  4. Database connection is established with retry logic.
  5. Routes are defined.
  6. Server begins listening on the configured port.
- Request handling:
  - Requests pass through global middleware (e.g., JSON parser).
  - Router matches the path and invokes the corresponding handler.
  - Handlers return JSON responses.
  - Database health checks perform actual database connectivity tests.

References:
- Lifecycle steps: [app.js:1-32](file://backend/app.js#L1-L32)

**Section sources**
- [app.js:1-32](file://backend/app.js#L1-L32)

### Error Handling Strategies
- Current state: Basic error handling is implemented in the database health endpoint with try/catch blocks.
- Default behavior:
  - Unhandled synchronous errors propagate to Express's default error handler.
  - Unknown routes result in a 404 response handled by Express.
  - Database connection failures return 503 status with detailed error messages.
- Recommended improvements:
  - Add centralized error-handling middleware to standardize error responses.
  - Implement validation and input sanitization where needed.
  - Use try/catch around async operations and map errors to consistent error shapes.

[No sources needed since this section provides general guidance]

### Scalability Considerations and Extension Points
- Modularization:
  - Split routes into separate files per feature and mount them under /api/* to keep app.js focused on configuration.
- Middleware composition:
  - Add logging, rate limiting, CORS, and security headers as reusable middleware.
- Configuration management:
  - Centralize environment-specific settings and validate required variables at startup.
- Observability:
  - Integrate structured logging and metrics collection for production readiness.
- Horizontal scaling:
  - Run multiple instances behind a reverse proxy or load balancer; ensure stateless design.
- Database scaling:
  - Leverage connection pooling for efficient resource utilization.
  - Consider read replicas for read-heavy workloads.

[No sources needed since this section provides general guidance]

## Database Layer Architecture

### Sequelize ORM Configuration
The database layer uses Sequelize ORM with MariaDB dialect and comprehensive configuration options:

- **Connection Configuration**: Supports host, port, database name, username, and password through environment variables.
- **Connection Pooling**: Configured with max 10 connections, min 0, acquire timeout of 30 seconds, and idle timeout of 10 seconds.
- **Query Logging**: Optional query logging controlled by DB_LOG environment variable.
- **Timezone Support**: Configurable timezone setting for database operations.
- **Model Definitions**: Underscored column names, UTF-8 charset, and Unicode collation support.

Key configuration references:
- Sequelize instance creation: [database.js:4-26](file://backend/config/database.js#L4-L26)
- Connection pool settings: [database.js:19-24](file://backend/config/database.js#L19-L24)
- Model definition defaults: [database.js:14-18](file://backend/config/database.js#L14-L18)

**Section sources**
- [database.js:4-26](file://backend/config/database.js#L4-L26)

### Database Connection Management
The application implements robust database connection management with retry logic:

- **Retry Mechanism**: Attempts database connection up to 15 times with 2-second delays between attempts.
- **Connection Testing**: Uses Sequelize's authenticate method to verify database connectivity.
- **Graceful Degradation**: Logs warnings when database is unavailable during startup.
- **Connection Cleanup**: Provides closeDatabase function for proper resource cleanup.

Connection management references:
- Retry logic implementation: [database.js:28-45](file://backend/config/database.js#L28-L45)
- Connection testing: [database.js:31](file://backend/config/database.js#L31)
- Connection cleanup: [database.js:47-49](file://backend/config/database.js#L47-L49)

```mermaid
flowchart TD
Start(["Application Startup"]) --> InitDB["Initialize Sequelize"]
InitDB --> TryConnect["Attempt Database Connection"]
TryConnect --> ConnectSuccess{"Connection Successful?"}
ConnectSuccess --> |Yes| LogConnected["Log Connection Success"]
ConnectSuccess --> |No| CheckRetries{"Max Retries Reached?"}
CheckRetries --> |No| WaitDelay["Wait 2 Seconds"]
WaitDelay --> TryConnect
CheckRetries --> |Yes| ThrowError["Throw Connection Error"]
LogConnected --> Ready["Database Ready"]
ThrowError --> Error["Application Error"]
```

**Diagram sources**
- [database.js:28-45](file://backend/config/database.js#L28-L45)

**Section sources**
- [database.js:28-45](file://backend/config/database.js#L28-L45)

## Migration System

### Umzug Migration Framework
The application integrates Umzug for database schema version control:

- **Migration Management**: Automatic discovery and execution of migration files.
- **Command Interface**: Provides CLI commands for migration operations (up, down, status).
- **Storage Integration**: Uses Sequelize storage for tracking migration history.
- **Error Handling**: Comprehensive error handling with proper exit codes and logging.

Migration script references:
- Umzug configuration: [migrate.js:6-11](file://backend/scripts/migrate.js#L6-L11)
- Command interface: [migrate.js:13-26](file://backend/scripts/migrate.js#L13-L26)
- Main execution flow: [migrate.js:28-46](file://backend/scripts/migrate.js#L28-L46)

Available npm scripts:
- `npm run db:migrate` - Apply pending migrations
- `npm run db:rollback` - Rollback last migration
- `npm run db:status` - Show migration status

**Section sources**
- [migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)

## Dependency Analysis
The backend depends on Express, dotenv, Sequelize ORM, MariaDB driver, and Umzug for migrations. Scripts provide development, production, and database management entry points.

```mermaid
graph LR
P["package.json"] --> D1["express"]
P --> D2["dotenv"]
P --> D3["sequelize"]
P --> D4["mariadb"]
P --> D5["umzug"]
A["app.js"] --> D1
A --> D2
A --> D3
M["scripts/migrate.js"] --> D5
M --> D3
C["config/database.js"] --> D3
C --> D4
```

**Diagram sources**
- [package.json:13-19](file://backend/package.json#L13-L19)
- [app.js:1-3](file://backend/app.js#L1-L3)
- [database.js:1-2](file://backend/config/database.js#L1-L2)
- [migrate.js:1-2](file://backend/scripts/migrate.js#L1-L2)

**Section sources**
- [package.json:1-21](file://backend/package.json#L1-L21)
- [app.js:1-3](file://backend/app.js#L1-L3)

## Performance Considerations
- Keep middleware minimal and only enable what is necessary.
- Avoid heavy computation in route handlers; offload to background jobs if needed.
- Enable compression and caching at the reverse proxy layer when deployed.
- Monitor memory and CPU usage; consider clustering or container orchestration for scale.
- **Database Performance**:
  - Connection pooling optimizes database connection reuse.
  - Query logging should be disabled in production (DB_LOG=false).
  - Consider database indexing strategies for frequently queried data.
  - Monitor connection pool utilization and adjust pool size based on workload.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Port conflicts:
  - Ensure no other process binds to the same PORT; verify the value loaded from environment variables.
- Missing environment variables:
  - Confirm .env exists and contains PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD; dotenv is imported at the top of app.js.
- JSON parsing issues:
  - Verify Content-Type is set to application/json when sending JSON payloads.
- 404 responses:
  - Check route paths and ensure they match exactly; Express returns 404 for unmatched routes.
- Database connection issues:
  - Verify database credentials and network connectivity.
  - Check database server availability and firewall rules.
  - Review connection pool settings if experiencing connection exhaustion.
- Migration problems:
  - Ensure migration files are properly formatted and placed in the correct directory.
  - Check database permissions for migration operations.
  - Use `npm run db:status` to diagnose migration state.

**Section sources**
- [app.js:1-6](file://backend/app.js#L1-L6)
- [app.js:10-25](file://backend/app.js#L10-L25)
- [database.js:4-26](file://backend/config/database.js#L4-L26)

## Conclusion
The backend is a comprehensive Express application with full database integration using Sequelize ORM. It demonstrates server initialization, JSON middleware, enhanced route definitions with database health checks, environment configuration, and schema migration capabilities. The application includes robust connection management with retry logic, connection pooling for performance optimization, and a complete migration system for schema version control. To evolve toward production readiness, consider modularizing routes, adding centralized error handling, observability, and advanced scaling patterns as outlined above.