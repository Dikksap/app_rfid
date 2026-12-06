# Backend Architecture

<cite>
**Referenced Files in This Document**
- [app.js](file://backend/app.js)
- [package.json](file://backend/package.json)
- [database.js](file://backend/config/database.js)
- [migrate.js](file://backend/scripts/migrate.js)
- [auth.js](file://backend/routes/auth.js)
- [users.js](file://backend/routes/users.js)
- [user.js](file://backend/models/user.js)
- [errors.js](file://backend/lib/errors.js)
- [create-users.js](file://backend/database/migrations/20261201100114-create-users.js)
</cite>

## Update Summary
**Changes Made**
- Implemented complete JWT-based authentication system with bcrypt password hashing
- Added comprehensive user management API with full CRUD operations
- Created centralized error handling utilities for consistent error responses
- Enhanced route organization with separate auth and users modules
- Integrated security best practices including input validation and password encryption
- Maintained existing health check endpoints while adding new authentication endpoints

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Authentication System](#authentication-system)
6. [User Management API](#user-management-api)
7. [Error Handling Strategy](#error-handling-strategy)
8. [Database Layer Architecture](#database-layer-architecture)
9. [Migration System](#migration-system)
10. [Dependency Analysis](#dependency-analysis)
11. [Performance Considerations](#performance-considerations)
12. [Security Considerations](#security-considerations)
13. [Troubleshooting Guide](#troubleshooting-guide)
14. [Conclusion](#conclusion)

## Introduction
This document describes the Express.js backend architecture with comprehensive authentication and user management capabilities. The application includes server initialization, middleware configuration (including JSON parsing), modular route definitions, environment variable usage via dotenv, request handling flow, centralized error handling strategies, database connection management, and schema migration capabilities. The backend now features JWT-based authentication with bcrypt password hashing and complete user management functionality.

## Project Structure
The backend is a Node.js application using Express 5 with ES modules and comprehensive authentication capabilities. The entry point is app.js, which initializes the Express application, configures middleware, defines routes for health checks and authentication, manages database connections, and starts the HTTP server. Dependencies include authentication packages like JWT and bcrypt alongside database-related packages.

```mermaid
graph TB
A["backend/app.js"] --> B["Express App Instance"]
A --> C["Middleware: express.json()"]
A --> D["Route: GET /api/health"]
A --> E["Route: GET /api/health/database"]
A --> F["Route: GET /api/hello"]
A --> G["Auth Router: /api/auth"]
A --> H["Users Router: /api/users"]
A --> I["Database Connection Manager"]
J["backend/routes/auth.js"] --> K["JWT Authentication"]
J --> L["bcrypt Password Hashing"]
M["backend/routes/users.js"] --> N["CRUD Operations"]
N --> O["Input Validation"]
P["backend/models/user.js"] --> Q["Sequelize User Model"]
R["backend/lib/errors.js"] --> S["Centralized Error Handling"]
H["backend/config/database.js"] --> T["Sequelize Configuration"]
U["backend/scripts/migrate.js"] --> V["Umzug Migration System"]
W["backend/package.json"] --> X["Dependencies: express, dotenv, sequelize, mariadb, umzug, bcrypt, jsonwebtoken"]
```

**Diagram sources**
- [app.js:1-37](file://backend/app.js#L1-L37)
- [auth.js:1-49](file://backend/routes/auth.js#L1-L49)
- [users.js:1-170](file://backend/routes/users.js#L1-L170)
- [user.js:1-38](file://backend/models/user.js#L1-L38)
- [errors.js:1-16](file://backend/lib/errors.js#L1-L16)
- [database.js:1-50](file://backend/config/database.js#L1-L50)
- [migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)
- [package.json:1-23](file://backend/package.json#L1-L23)

**Section sources**
- [app.js:1-37](file://backend/app.js#L1-L37)
- [package.json:1-23](file://backend/package.json#L1-L23)

## Core Components
- **Server Initialization**: Creates an Express application instance and reads the port from environment variables with a fallback default.
- **Authentication System**: Implements JWT-based authentication with bcrypt password hashing for secure user authentication.
- **User Management**: Provides comprehensive CRUD operations for user entities with proper validation and security measures.
- **Database Integration**: Initializes Sequelize ORM with MariaDB dialect, connection pooling, and retry logic for database connectivity.
- **Middleware Configuration**: Enables JSON body parsing globally using express.json().
- **Enhanced Route Definitions**: Implements health check endpoints and modular authentication/user management routes.
- **Centralized Error Handling**: Provides consistent error response formatting and specific error type handling.
- **Environment Variables**: Uses dotenv to load .env values at startup; PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_LOG, DB_TIMEZONE, JWT_SECRET, and JWT_EXPIRES_IN are supported.
- **Lifecycle Management**: Starts database connections before listening on the configured port and logs the running URL.

Key implementation references:
- Server creation and port resolution: [app.js:7-8](file://backend/app.js#L7-L8)
- Database import and connection: [app.js:3](file://backend/app.js#L3), [app.js:32](file://backend/app.js#L32)
- JSON middleware setup: [app.js:10](file://backend/app.js#L10)
- Health endpoint: [app.js:12-14](file://backend/app.js#L12-L14)
- Database health endpoint: [app.js:16-23](file://backend/app.js#L16-L23)
- Hello endpoint: [app.js:25-27](file://backend/app.js#L25-L27)
- Auth router mounting: [app.js:29](file://backend/app.js#L29)
- Users router mounting: [app.js:30](file://backend/app.js#L30)
- Server listen and logging: [app.js:34-36](file://backend/app.js#L34-L36)
- dotenv import: [app.js:1](file://backend/app.js#L1)

**Section sources**
- [app.js:1-37](file://backend/app.js#L1-L37)

## Architecture Overview
The backend follows a comprehensive request-response pattern with integrated authentication and database management:
- On startup, dotenv loads environment variables.
- Express is initialized and JSON parsing middleware is registered.
- Database connection is established with retry logic before starting the server.
- Routes are defined for health checks and mounted routers for authentication and user management.
- The server listens on the configured port and responds to incoming requests.

```mermaid
sequenceDiagram
participant Client as "HTTP Client"
participant App as "Express App"
participant JSONMW as "express.json()"
participant Health as "GET /api/health"
participant DBHealth as "GET /api/health/database"
participant Hello as "GET /api/hello"
participant Auth as "POST /api/auth/login"
participant Users as "User Management"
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
App->>Auth : Mount auth router
App->>Users : Mount users router
App->>App : Listen on PORT
Note over Client,App : Request Flow
Client->>App : GET /api/health
App->>JSONMW : Parse JSON bodies (if any)
JSONMW-->>App : Continue
App->>Health : Handle request
Health-->>Client : { status : "ok" }
Client->>App : POST /api/auth/login
App->>JSONMW : Parse JSON bodies
JSONMW-->>App : Continue
App->>Auth : Handle authentication
Auth->>DBConn : Verify user credentials
DBConn-->>Auth : User data
Auth-->>Client : { token, user }
Client->>App : GET /api/users
App->>JSONMW : Parse JSON bodies (if any)
JSONMW-->>App : Continue
App->>Users : Handle user request
Users->>DBConn : Query database
DBConn-->>Users : User data
Users-->>Client : { status : "ok", data : [...] }
```

**Diagram sources**
- [app.js:1-37](file://backend/app.js#L1-L37)
- [auth.js:21-46](file://backend/routes/auth.js#L21-L46)
- [users.js:65-167](file://backend/routes/users.js#L65-L167)
- [database.js:28-45](file://backend/config/database.js#L28-L45)

## Authentication System

### JWT-Based Authentication
The authentication system implements industry-standard JWT (JSON Web Tokens) for secure user authentication:

- **Token Generation**: Creates signed JWT tokens containing user information (id, email, nama) with configurable expiration times.
- **Password Security**: Uses bcrypt with 10 salt rounds for secure password hashing and comparison.
- **Login Endpoint**: `/api/auth/login` accepts email and password, validates credentials, and returns JWT tokens.
- **Environment Configuration**: Requires JWT_SECRET environment variable for token signing and supports JWT_EXPIRES_IN for token lifetime configuration.
- **Error Handling**: Provides specific error messages for invalid credentials and missing required fields.

Key implementation references:
- Token signing function: [auth.js:9-19](file://backend/routes/auth.js#L9-L19)
- Login endpoint implementation: [auth.js:21-46](file://backend/routes/auth.js#L21-L46)
- Password verification with bcrypt: [auth.js:32](file://backend/routes/auth.js#L32)
- JWT secret validation: [auth.js:10-14](file://backend/routes/auth.js#L10-L14)

```mermaid
flowchart TD
Start(["POST /api/auth/login"]) --> Validate["Validate email & password"]
Validate --> CheckFields{"Both fields present?"}
CheckFields --> |No| Return400["Return 400 Bad Request"]
CheckFields --> |Yes| FindUser["Find user by email"]
FindUser --> UserFound{"User exists?"}
UserFound --> |No| Return401["Return 401 Unauthorized"]
UserFound --> |Yes| ComparePass["Compare passwords with bcrypt"]
ComparePass --> PassMatch{"Password matches?"}
PassMatch --> |No| Return401["Return 401 Unauthorized"]
PassMatch --> |Yes| GenerateToken["Generate JWT token"]
GenerateToken --> ReturnSuccess["Return {status: 'ok', data: {token, user}}"]
```

**Diagram sources**
- [auth.js:21-46](file://backend/routes/auth.js#L21-L46)

**Section sources**
- [auth.js:1-49](file://backend/routes/auth.js#L1-L49)

## User Management API

### Comprehensive CRUD Operations
The user management system provides complete CRUD (Create, Read, Update, Delete) operations with robust validation and security:

- **List Users**: `GET /api/users` returns all users excluding password fields.
- **Get User**: `GET /api/users/:id` retrieves a specific user by ID with validation.
- **Create User**: `POST /api/users` creates new users with password hashing and field validation.
- **Update User**: `PUT /api/users/:id` updates user fields with partial update support and password hashing.
- **Delete User**: `DELETE /api/users/:id` removes users with proper existence checking.

### Input Validation and Security
- **Field Validation**: Comprehensive validation for nama (name), email, and password fields.
- **Password Security**: Automatic bcrypt hashing for password fields during create and update operations.
- **Data Sanitization**: Email normalization to lowercase and whitespace trimming.
- **ID Validation**: Numeric ID validation with positive integer checking.
- **Response Security**: Automatic exclusion of sensitive password fields from responses.

Key implementation references:
- User listing endpoint: [users.js:65-72](file://backend/routes/users.js#L65-L72)
- User creation with validation: [users.js:94-111](file://backend/routes/users.js#L94-L111)
- User update with partial updates: [users.js:113-146](file://backend/routes/users.js#L113-L146)
- User deletion: [users.js:148-167](file://backend/routes/users.js#L148-L167)
- Field validation helper: [users.js:23-63](file://backend/routes/users.js#L23-L63)
- Password hashing utility: [users.js:104](file://backend/routes/users.js#L104), [users.js:138](file://backend/routes/users.js#L138)

```mermaid
flowchart TD
Start(["User Management Request"]) --> RouteType{"Request Type"}
RouteType --> |GET /| ListUsers["List all users<br/>Exclude password fields"]
RouteType --> |GET /:id| GetUser["Get user by ID<br/>Validate ID format"]
RouteType --> |POST /| CreateUser["Create user<br/>Hash password<br/>Validate all fields"]
RouteType --> |PUT /:id| UpdateUser["Update user<br/>Partial updates<br/>Hash if password changed"]
RouteType --> |DELETE /:id| DeleteUser["Delete user<br/>Verify existence"]
ListUsers --> Success["Return {status: 'ok', data: [...]}"]
GetUser --> Success
CreateUser --> Success
UpdateUser --> Success
DeleteUser --> NoContent["Return 204 No Content"]
```

**Diagram sources**
- [users.js:65-167](file://backend/routes/users.js#L65-L167)

**Section sources**
- [users.js:1-170](file://backend/routes/users.js#L1-L170)

## Error Handling Strategy

### Centralized Error Management
The application implements a centralized error handling system that provides consistent error responses across all endpoints:

- **Standardized Format**: All errors follow a consistent `{status: 'error', message}` response format.
- **Specific Error Types**: Handles different error types appropriately:
  - `SequelizeUniqueConstraintError`: Returns 409 Conflict for duplicate emails.
  - `SequelizeValidationError`: Returns 400 Bad Request with validation error details.
  - Generic errors: Returns 503 Service Unavailable with error messages.
- **Helper Functions**: Provides `fail()` for manual error responses and `failFromError()` for automatic error processing.
- **Consistent Status Codes**: Maps database and validation errors to appropriate HTTP status codes.

Key implementation references:
- Error helper functions: [errors.js:1-16](file://backend/lib/errors.js#L1-L16)
- Unique constraint handling: [errors.js:6-8](file://backend/lib/errors.js#L6-L8)
- Validation error handling: [errors.js:10-12](file://backend/lib/errors.js#L10-L12)
- Default error handling: [errors.js:14](file://backend/lib/errors.js#L14)

```mermaid
flowchart TD
Start(["Error Occurs"]) --> CheckType{"Error Type?"}
CheckType --> |SequelizeUniqueConstraintError| Return409["Return 409 Conflict<br/>'Email sudah terdaftar'"]
CheckType --> |SequelizeValidationError| Return400["Return 400 Bad Request<br/>Validation messages"]
CheckType --> |Other Errors| Return503["Return 503 Service Unavailable<br/>Error message"]
Return409 --> End(["Error Response"])
Return400 --> End
Return503 --> End
```

**Diagram sources**
- [errors.js:1-16](file://backend/lib/errors.js#L1-L16)

**Section sources**
- [errors.js:1-16](file://backend/lib/errors.js#L1-L16)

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
The backend depends on Express, dotenv, Sequelize ORM, MariaDB driver, Umzug for migrations, bcrypt for password hashing, and JWT for authentication. Scripts provide development, production, and database management entry points.

```mermaid
graph LR
P["package.json"] --> D1["express"]
P --> D2["dotenv"]
P --> D3["sequelize"]
P --> D4["mariadb"]
P --> D5["umzug"]
P --> D6["bcrypt"]
P --> D7["jsonwebtoken"]
A["app.js"] --> D1
A --> D2
A --> D3
M["scripts/migrate.js"] --> D5
M --> D3
C["config/database.js"] --> D3
C --> D4
AR["routes/auth.js"] --> D6
AR --> D7
UR["routes/users.js"] --> D6
```

**Diagram sources**
- [package.json:13-21](file://backend/package.json#L13-L21)
- [app.js:1-3](file://backend/app.js#L1-L3)
- [database.js:1-2](file://backend/config/database.js#L1-L2)
- [migrate.js:1-2](file://backend/scripts/migrate.js#L1-L2)
- [auth.js:1-3](file://backend/routes/auth.js#L1-L3)
- [users.js:1-2](file://backend/routes/users.js#L1-L2)

**Section sources**
- [package.json:1-23](file://backend/package.json#L1-L23)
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
- **Authentication Performance**:
  - JWT token generation is lightweight and stateless.
  - bcrypt password hashing adds computational overhead but ensures security.
  - Consider implementing token caching strategies for high-traffic applications.

## Security Considerations

### Authentication Security
- **Password Hashing**: All passwords are hashed using bcrypt with 10 salt rounds before storage.
- **JWT Security**: Tokens are signed with a secret key stored in environment variables.
- **Input Validation**: Comprehensive validation prevents SQL injection and other common attacks.
- **Sensitive Data Protection**: Password fields are automatically excluded from API responses.

### Environment Security
- **Secret Management**: JWT_SECRET must be set in environment variables for token signing.
- **Database Credentials**: Database connection details should be managed securely through environment variables.
- **Configuration Validation**: Application validates required environment variables at startup.

**Section sources**
- [auth.js:10-14](file://backend/routes/auth.js#L10-L14)
- [users.js:104](file://backend/routes/users.js#L104)
- [users.js:138](file://backend/routes/users.js#L138)

## Troubleshooting Guide
- Port conflicts:
  - Ensure no other process binds to the same PORT; verify the value loaded from environment variables.
- Missing environment variables:
  - Confirm .env exists and contains PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, JWT_SECRET; dotenv is imported at the top of app.js.
- JSON parsing issues:
  - Verify Content-Type is set to application/json when sending JSON payloads.
- 404 responses:
  - Check route paths and ensure they match exactly; Express returns 404 for unmatched routes.
- Database connection issues:
  - Verify database credentials and network connectivity.
  - Check database server availability and firewall rules.
  - Review connection pool settings if experiencing connection exhaustion.
- Authentication issues:
  - Ensure JWT_SECRET is properly configured in environment variables.
  - Verify bcrypt compatibility and password hashing consistency.
  - Check token expiration settings (JWT_EXPIRES_IN).
- User management issues:
  - Validate email format and uniqueness constraints.
  - Ensure password meets minimum length requirements (8 characters).
  - Check database permissions for user operations.
- Migration problems:
  - Ensure migration files are properly formatted and placed in the correct directory.
  - Check database permissions for migration operations.
  - Use `npm run db:status` to diagnose migration state.

**Section sources**
- [app.js:1-8](file://backend/app.js#L1-L8)
- [app.js:12-30](file://backend/app.js#L12-L30)
- [database.js:4-26](file://backend/config/database.js#L4-L26)
- [auth.js:10-14](file://backend/routes/auth.js#L10-L14)
- [users.js:23-63](file://backend/routes/users.js#L23-L63)

## Conclusion
The backend is a comprehensive Express application with full authentication and user management capabilities using Sequelize ORM. It demonstrates server initialization, JSON middleware, enhanced route definitions with database health checks, environment configuration, schema migration capabilities, JWT-based authentication with bcrypt password hashing, and centralized error handling. The application includes robust connection management with retry logic, connection pooling for performance optimization, a complete migration system for schema version control, and comprehensive user management with proper security measures. To evolve toward production readiness, consider implementing rate limiting, advanced monitoring, and additional security layers as outlined above.