# API Reference

<cite>
**Referenced Files in This Document**   
- [app.js](file://backend/app.js)
- [App.jsx](file://frontend/src/App.jsx)
- [README.md](file://README.md)
- [package.json (backend)](file://backend/package.json)
- [package.json (frontend)](file://frontend/package.json)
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
This document provides comprehensive API documentation for the backend endpoints and shows how the React frontend consumes them. It includes HTTP methods, URL patterns, request/response schemas, example curl commands, status codes, error handling patterns, authentication considerations, rate limiting policies, versioning strategy, debugging techniques, and common integration issues.

The project is a simple full-stack starter:
- Backend: Express server with two GET endpoints.
- Frontend: React application using Vite that calls the backend via a development proxy.

**Section sources**
- [README.md:1-39](file://README.md#L1-L39)

## Project Structure
At a high level:
- backend/ contains the Express server.
- frontend/ contains the React app built with Vite.
- The root README explains how to run both sides and notes that the frontend proxies /api requests to the backend during development.

```mermaid
graph TB
subgraph "Frontend"
FE["React App<br/>Vite Dev Server"]
end
subgraph "Backend"
BE["Express Server<br/>Node.js"]
end
FE --> |"Proxy /api → http://localhost:3000"| BE
```

**Diagram sources**
- [README.md:31-31](file://README.md#L31-L31)
- [package.json (backend):6-8](file://backend/package.json#L6-L8)
- [package.json (frontend):6-10](file://frontend/package.json#L6-L10)

**Section sources**
- [README.md:10-31](file://README.md#L10-L31)
- [package.json (backend):1-15](file://backend/package.json#L1-L15)
- [package.json (frontend):1-24](file://frontend/package.json#L1-L24)

## Core Components
- Backend entry point defines two GET endpoints:
  - GET /api/health returns a JSON object with a status field.
  - GET /api/hello returns a JSON object with a message field.
- Frontend component fetches /api/hello on mount and displays connection status and message.

Key responsibilities:
- Backend: Serve JSON responses and listen on a configurable port.
- Frontend: Call the API, handle success/error states, and render UI feedback.

**Section sources**
- [app.js:9-15](file://backend/app.js#L9-L15)
- [App.jsx:9-36](file://frontend/src/App.jsx#L9-L36)

## Architecture Overview
The runtime flow during development uses Vite’s dev server as a reverse proxy so that browser requests to /api are forwarded to the backend running locally on port 3000.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant Express as "Express Server"
Browser->>Vite : GET /api/hello
Vite->>Express : GET /api/hello
Express-->>Vite : 200 OK {message}
Vite-->>Browser : 200 OK {message}
```

**Diagram sources**
- [README.md:31-31](file://README.md#L31-L31)
- [app.js:13-15](file://backend/app.js#L13-L15)
- [App.jsx:12-23](file://frontend/src/App.jsx#L12-L23)

## Detailed Component Analysis

### Endpoint: GET /api/health
Purpose: Health check endpoint used by monitoring systems or frontends to verify backend availability.

- Method: GET
- URL pattern: /api/health
- Authentication: None
- Request body: None
- Response schema:
  - Content-Type: application/json
  - Body:
    - status: string — expected value "ok"
- Status codes:
  - 200 OK: Successful health check
  - 5xx: Internal server errors (e.g., process crash)
- Example curl:
  - curl -sS http://localhost:3000/api/health

Expected response example:
{
  "status": "ok"
}

Error handling:
- No explicit error handling is implemented; any unhandled exception will result in a 5xx response from Express.

**Section sources**
- [app.js:9-11](file://backend/app.js#L9-L11)

### Endpoint: GET /api/hello
Purpose: Connectivity test endpoint returning a greeting message.

- Method: GET
- URL pattern: /api/hello
- Authentication: None
- Request body: None
- Response schema:
  - Content-Type: application/json
  - Body:
    - message: string — greeting text
- Status codes:
  - 200 OK: Successful response
  - 5xx: Internal server errors (e.g., process crash)
- Example curl:
  - curl -sS http://localhost:3000/api/hello

Expected response example:
{
  "message": "Halo dari Express!"
}

Error handling:
- No explicit error handling is implemented; any unhandled exception will result in a 5xx response from Express.

**Section sources**
- [app.js:13-15](file://backend/app.js#L13-L15)

### Client-Side Integration (React + Vite)
The React app calls /api/hello on mount, parses JSON, updates state, and renders connection status and message. Errors set a disconnected state and display an error message.

Integration highlights:
- Uses fetch to call /api/hello.
- Checks response.ok and throws on failure.
- Updates UI state for loading, connected, and disconnected scenarios.
- During development, Vite proxies /api to http://localhost:3000.

```mermaid
flowchart TD
Start(["Component Mount"]) --> Fetch["Fetch /api/hello"]
Fetch --> CheckOK{"Response ok?"}
CheckOK --> |No| SetError["Set error state<br/>Status: disconnected"]
CheckOK --> |Yes| ParseJSON["Parse JSON"]
ParseJSON --> UpdateUI["Update message and status<br/>Status: connected"]
SetError --> End(["Render Error UI"])
UpdateUI --> End
```

**Diagram sources**
- [App.jsx:9-36](file://frontend/src/App.jsx#L9-L36)

Example usage in React:
- See the useEffect block that performs the fetch and state updates.

**Section sources**
- [App.jsx:9-36](file://frontend/src/App.jsx#L9-L36)
- [README.md:31-31](file://README.md#L31-L31)

## Dependency Analysis
- Backend dependencies:
  - express: HTTP server framework.
  - dotenv: Environment variable loader.
- Frontend dependencies:
  - react, react-dom: UI library.
  - vite: Build tool and dev server with proxy support.

```mermaid
graph LR
A["frontend/package.json"] --> B["react"]
A --> C["vite"]
D["backend/package.json"] --> E["express"]
D --> F["dotenv"]
```

**Diagram sources**
- [package.json (frontend):12-21](file://frontend/package.json#L12-L21)
- [package.json (backend):10-13](file://backend/package.json#L10-L13)

**Section sources**
- [package.json (frontend):1-24](file://frontend/package.json#L1-L24)
- [package.json (backend):1-15](file://backend/package.json#L1-L15)

## Performance Considerations
- These endpoints are lightweight and synchronous; performance is not a concern at this scale.
- For production:
  - Enable compression if needed.
  - Add caching headers for static data where appropriate.
  - Monitor memory and CPU usage under load.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:

- Frontend cannot reach backend:
  - Ensure the backend is running on port 3000 (or the configured PORT).
  - Confirm Vite dev server is proxying /api to the backend.
  - Verify CORS is not blocking requests when running outside the dev proxy.

- Unexpected 5xx errors:
  - Check backend logs for unhandled exceptions.
  - Validate environment variables (e.g., PORT).

- Port conflicts:
  - Change the backend port via environment configuration and update client expectations accordingly.

- Development proxy misconfiguration:
  - Confirm the frontend is using Vite’s dev server and that it forwards /api to http://localhost:3000.

Operational tips:
- Use curl against the backend directly to isolate frontend vs. backend issues.
- Inspect network tab in the browser to verify request URLs and responses.

**Section sources**
- [README.md:31-31](file://README.md#L31-L31)
- [app.js:5-5](file://backend/app.js#L5-L5)
- [App.jsx:12-29](file://frontend/src/App.jsx#L12-L29)

## Authentication, Rate Limiting, and Versioning

- Authentication:
  - Currently none. Both endpoints are public.
  - Recommendation: Add JWT or session-based auth before exposing sensitive routes.

- Rate Limiting:
  - Not implemented.
  - Recommendation: Introduce a rate limiter (e.g., per IP or per user) to protect endpoints from abuse.

- Versioning Strategy:
  - Not currently versioned.
  - Recommendation: Prefix endpoints with a version segment (e.g., /api/v1/...) to enable backward-compatible evolution.

[No sources needed since this section provides general guidance]

## Conclusion
The backend exposes two simple GET endpoints for health checks and connectivity testing. The React frontend demonstrates basic API consumption and error handling. For production readiness, consider adding authentication, rate limiting, error middleware, logging, and a clear API versioning strategy.

[No sources needed since this section summarizes without analyzing specific files]