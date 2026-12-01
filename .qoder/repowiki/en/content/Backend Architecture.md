# Backend Architecture

<cite>
**Referenced Files in This Document**
- [app.js](file://backend/app.js)
- [package.json](file://backend/package.json)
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
This document describes the Express.js backend architecture, focusing on server initialization, middleware configuration (including JSON parsing), route definitions, environment variable usage via dotenv for PORT configuration, request handling flow, and error handling strategies. It also provides guidance on scalability and extension points for adding new endpoints.

## Project Structure
The backend is a minimal Node.js application using Express 5 with ES modules. The entry point is app.js, which initializes the Express application, configures middleware, defines routes, and starts the HTTP server. Dependencies are declared in package.json.

```mermaid
graph TB
A["backend/app.js"] --> B["Express App Instance"]
A --> C["Middleware: express.json()"]
A --> D["Route: GET /api/health"]
A --> E["Route: GET /api/hello"]
A --> F["Server Listen on PORT"]
G["backend/package.json"] --> H["Dependencies: express, dotenv"]
G --> I["Scripts: dev, start"]
```

**Diagram sources**
- [app.js:1-20](file://backend/app.js#L1-L20)
- [package.json:1-15](file://backend/package.json#L1-L15)

**Section sources**
- [app.js:1-20](file://backend/app.js#L1-L20)
- [package.json:1-15](file://backend/package.json#L1-L15)

## Core Components
- Server Initialization: Creates an Express application instance and reads the port from environment variables with a fallback default.
- Middleware Configuration: Enables JSON body parsing globally using express.json().
- Route Definitions: Implements two GET endpoints:
  - /api/health returns a simple status object.
  - /api/hello returns a greeting message.
- Environment Variables: Uses dotenv to load .env values at startup; PORT is read from process.env.PORT with a default value.
- Lifecycle: Starts listening on the configured port and logs the running URL.

Key implementation references:
- Server creation and port resolution: [app.js:4-5](file://backend/app.js#L4-L5)
- JSON middleware setup: [app.js:7](file://backend/app.js#L7)
- Health endpoint: [app.js:9-11](file://backend/app.js#L9-L11)
- Hello endpoint: [app.js:13-15](file://backend/app.js#L13-L15)
- Server listen and logging: [app.js:17-19](file://backend/app.js#L17-L19)
- dotenv import: [app.js:1](file://backend/app.js#L1)

**Section sources**
- [app.js:1-20](file://backend/app.js#L1-L20)

## Architecture Overview
The backend follows a straightforward request-response pattern:
- On startup, dotenv loads environment variables.
- Express is initialized and JSON parsing middleware is registered.
- Routes are defined for health checks and a hello response.
- The server listens on the configured port and responds to incoming requests.

```mermaid
sequenceDiagram
participant Client as "HTTP Client"
participant App as "Express App"
participant JSONMW as "express.json()"
participant Health as "GET /api/health"
participant Hello as "GET /api/hello"
Note over App : Startup
App->>App : Load dotenv/config
App->>App : Create Express instance
App->>App : Register JSON middleware
App->>Health : Define route
App->>Hello : Define route
App->>App : Listen on PORT
Note over Client,App : Request Flow
Client->>App : GET /api/health
App->>JSONMW : Parse JSON bodies (if any)
JSONMW-->>App : Continue
App->>Health : Handle request
Health-->>Client : { status : "ok" }
Client->>App : GET /api/hello
App->>JSONMW : Parse JSON bodies (if any)
JSONMW-->>App : Continue
App->>Hello : Handle request
Hello-->>Client : { message : "Halo dari Express!" }
```

**Diagram sources**
- [app.js:1-20](file://backend/app.js#L1-L20)

## Detailed Component Analysis

### Server Initialization and Environment Configuration
- The application imports dotenv to load environment variables before creating the Express app.
- The Express app instance is created and the port is resolved from process.env.PORT with a default fallback.
- The server starts listening on the resolved port and logs the local URL.

References:
- dotenv import and environment loading: [app.js:1](file://backend/app.js#L1)
- Port resolution: [app.js:5](file://backend/app.js#L5)
- Server listen and log: [app.js:17-19](file://backend/app.js#L17-L19)

**Section sources**
- [app.js:1-6](file://backend/app.js#L1-L6)
- [app.js:17-19](file://backend/app.js#L17-L19)

### Middleware Configuration (JSON Parsing)
- Global JSON body parsing is enabled via express.json(), allowing clients to send JSON payloads that will be parsed into req.body.

Reference:
- JSON middleware registration: [app.js:7](file://backend/app.js#L7)

**Section sources**
- [app.js:7](file://backend/app.js#L7)

### Route Definition Patterns
- Two GET routes are defined directly in the entry file:
  - /api/health returns a JSON object indicating service status.
  - /api/hello returns a JSON object with a greeting message.
- Responses are structured as JSON objects using response.json().

References:
- Health route definition and response structure: [app.js:9-11](file://backend/app.js#L9-L11)
- Hello route definition and response structure: [app.js:13-15](file://backend/app.js#L13-L15)

```mermaid
flowchart TD
Start(["Incoming Request"]) --> CheckPath{"Path matches?"}
CheckPath --> |/api/health| Health["Return JSON { status: 'ok' }"]
CheckPath --> |/api/hello| Hello["Return JSON { message: 'Halo dari Express!' }"]
CheckPath --> |Other| NotFound["No matching route<br/>Express handles 404 by default"]
```

**Diagram sources**
- [app.js:9-15](file://backend/app.js#L9-L15)

**Section sources**
- [app.js:9-15](file://backend/app.js#L9-L15)

### Express Server Lifecycle
- Startup sequence:
  1. dotenv/config loads environment variables.
  2. Express app instance is created.
  3. JSON middleware is registered.
  4. Routes are defined.
  5. Server begins listening on the configured port.
- Request handling:
  - Requests pass through global middleware (e.g., JSON parser).
  - Router matches the path and invokes the corresponding handler.
  - Handlers return JSON responses.

References:
- Lifecycle steps: [app.js:1-19](file://backend/app.js#L1-L19)

**Section sources**
- [app.js:1-19](file://backend/app.js#L1-L19)

### Error Handling Strategies
- Current state: No explicit error-handling middleware or custom error handlers are implemented.
- Default behavior:
  - Unhandled synchronous errors propagate to Express’s default error handler.
  - Unknown routes result in a 404 response handled by Express.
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

[No sources needed since this section provides general guidance]

## Dependency Analysis
The backend depends on Express and dotenv. Scripts provide development and production entry points.

```mermaid
graph LR
P["package.json"] --> D1["express"]
P --> D2["dotenv"]
A["app.js"] --> D1
A --> D2
```

**Diagram sources**
- [package.json:10-13](file://backend/package.json#L10-L13)
- [app.js:1-2](file://backend/app.js#L1-L2)

**Section sources**
- [package.json:1-15](file://backend/package.json#L1-L15)
- [app.js:1-2](file://backend/app.js#L1-L2)

## Performance Considerations
- Keep middleware minimal and only enable what is necessary.
- Avoid heavy computation in route handlers; offload to background jobs if needed.
- Enable compression and caching at the reverse proxy layer when deployed.
- Monitor memory and CPU usage; consider clustering or container orchestration for scale.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Port conflicts:
  - Ensure no other process binds to the same PORT; verify the value loaded from environment variables.
- Missing environment variables:
  - Confirm .env exists and contains PORT; dotenv is imported at the top of app.js.
- JSON parsing issues:
  - Verify Content-Type is set to application/json when sending JSON payloads.
- 404 responses:
  - Check route paths and ensure they match exactly; Express returns 404 for unmatched routes.

**Section sources**
- [app.js:1-5](file://backend/app.js#L1-L5)
- [app.js:7-15](file://backend/app.js#L7-L15)

## Conclusion
The backend is a concise Express application that demonstrates server initialization, JSON middleware, and basic route definitions. It uses dotenv for environment configuration and exposes health and hello endpoints. To evolve toward production readiness, consider modularizing routes, adding centralized error handling, observability, and scaling patterns as outlined above.