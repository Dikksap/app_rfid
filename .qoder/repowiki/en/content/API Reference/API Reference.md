# API Reference

<cite>
**Referenced Files in This Document**   
- [app.js](file://backend/app.js)
- [auth.js](file://backend/routes/auth.js)
- [users.js](file://backend/routes/users.js)
- [rfid.js](file://backend/routes/rfid.js)
- [helm.js](file://backend/routes/helm.js)
- [master.js](file://backend/routes/master.js)
- [scanLog.js](file://backend/routes/scanLog.js)
- [auth.js](file://backend/lib/auth.js)
- [errors.js](file://backend/lib/errors.js)
- [database.js](file://backend/config/database.js)
- [helmService.js](file://backend/lib/helmService.js)
- [helm.js](file://backend/models/helm.js)
- [api.js](file://frontend/src/lib/api.js)
- [session.js](file://frontend/src/lib/session.js)
- [helm.js](file://frontend/src/lib/helm.js)
- [rfid.js](file://frontend/src/lib/rfid.js)
- [LoginPage.jsx](file://frontend/src/pages/LoginPage.jsx)
- [RegisterPage.jsx](file://frontend/src/pages/RegisterPage.jsx)
- [OverviewTab.jsx](file://frontend/src/components/OverviewTab.jsx)
- [TrendChart.jsx](file://frontend/src/components/TrendChart.jsx)
- [HelmDataTab.jsx](file://frontend/src/components/HelmDataTab.jsx)
- [HelmResumeTab.jsx](file://frontend/src/components/HelmResumeTab.jsx)
- [HelmRegisterForm.jsx](file://frontend/src/components/HelmRegisterForm.jsx)
- [rfidStore.js](file://backend/lib/rfidStore.js)
</cite>

## Update Summary
**Changes Made**   
- Updated PATCH /api/helm/:id endpoint documentation to reflect optional EPC field support for label corrections
- Updated DELETE /api/helm/:id endpoint documentation to reflect expanded deletion permissions allowing helmets in any status to be deleted
- Enhanced error handling documentation for duplicate EPC entries in PATCH operations
- Updated helmet registration workflow examples to include label correction scenarios
- Added troubleshooting guidance for PATCH and DELETE operations with new behavior

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Authentication Endpoints](#authentication-endpoints)
6. [User Management Endpoints](#user-management-endpoints)
7. [RFID Operations Endpoints](#rfid-operations-endpoints)
8. [Helmet Registration Endpoints](#helmet-registration-endpoints)
9. [Master Data Management Endpoints](#master-data-management-endpoints)
10. [Audit Log Access Endpoints](#audit-log-access-endpoints)
11. [Health Check Endpoints](#health-check-endpoints)
12. [Real-Time Streaming with SSE](#real-time-streaming-with-sse)
13. [Client-Side Integration](#client-side-integration)
14. [Security Considerations](#security-considerations)
15. [Error Handling Patterns](#error-handling-patterns)
16. [Troubleshooting Guide](#troubleshooting-guide)
17. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive API documentation for the backend endpoints, focusing on RFID operations, helmet registration workflows, master data management, audit log access, and production analytics. The application includes secure JWT-based authentication, real-time data streaming via Server-Sent Events (SSE), and production-ready health monitoring endpoints with comprehensive analytics capabilities.

The project is a full-stack application with:
- Backend: Express server with JWT authentication, RFID operations with scan sessions, helmet management with resume tracking, master data CRUD, SSE streaming, and advanced analytics endpoints
- Frontend: React application using Vite that implements authentication flows, real-time monitoring, dashboard analytics, trend visualization, and product resume tracking

**Section sources**
- [app.js:1-62](file://backend/app.js#L1-L62)
- [auth.js:1-31](file://backend/routes/auth.js#L1-L31)
- [rfid.js:1-142](file://backend/routes/rfid.js#L1-L142)
- [helm.js:1-327](file://backend/routes/helm.js#L1-L327)

## Project Structure
At a high level:
- backend/ contains the Express server with modular route handlers for RFID, helmets, master data, audit logs, and analytics
- frontend/ contains the React app built with Vite with real-time monitoring and dashboard analytics capabilities
- Authentication is handled via JWT tokens stored in localStorage with SSE token support
- User data and operational data are managed through RESTful endpoints with proper validation
- Analytics endpoints provide production statistics, trend visualization, and product resume tracking with timezone awareness

```mermaid
graph TB
subgraph "Frontend"
FE["React App<br/>Vite Dev Server"]
AUTH["Auth State<br/>localStorage"]
SSE["EventSource<br/>Real-time Stream"]
DASHBOARD["Dashboard Components<br/>Overview & Trend Charts"]
ANALYTICS["Analytics Layer<br/>Summary, Trend & Resume Fetchers"]
RESUME["Resume Tab<br/>Product Tracking"]
SCAN["Scan Page<br/>RFID Session Control"]
end
subgraph "Backend"
BE["Express Server<br/>Node.js"]
AUTH_ROUTES["/api/auth/*<br/>JWT Authentication"]
USER_ROUTES["/api/users/*<br/>CRUD Operations"]
RFID_ROUTES["/api/rfid/*<br/>RFID Operations + Scan Sessions + SSE"]
HELM_ROUTES["/api/helm/*<br/>Helmet Management + Summary + Trend + Resume"]
MASTER_ROUTES["/api/warna,/api/varian<br/>Master Data CRUD"]
LOG_ROUTES["/api/scan-log/*<br/>Audit Logs"]
DB["MariaDB<br/>Sequelize ORM"]
MQTT["MQTT Bridge<br/>ESP32 Communication"]
STORE["RFID Store<br/>Session Management"]
end
FE --> AUTH
FE --> BE
FE --> SSE
FE --> DASHBOARD
FE --> ANALYTICS
FE --> RESUME
FE --> SCAN
BE --> AUTH_ROUTES
BE --> USER_ROUTES
BE --> RFID_ROUTES
BE --> HELM_ROUTES
BE --> MASTER_ROUTES
BE --> LOG_ROUTES
BE --> DB
BE --> MQTT
BE --> STORE
```

**Diagram sources**
- [app.js:35-41](file://backend/app.js#L35-L41)
- [rfid.js:16-142](file://backend/routes/rfid.js#L16-L142)
- [helm.js:11-327](file://backend/routes/helm.js#L11-L327)
- [HelmResumeTab.jsx:1-324](file://frontend/src/components/HelmResumeTab.jsx#L1-L324)
- [rfidStore.js:1-465](file://backend/lib/rfidStore.js#L1-L465)

**Section sources**
- [app.js:1-62](file://backend/app.js#L1-L62)

## Core Components
- **Authentication System**: JWT-based authentication with secure password hashing and SSE token support
- **RFID Operations**: Real-time RFID tag reading with control commands, scan sessions, status monitoring, and session management
- **Helmet Management**: Complete CRUD operations for helmet registration with EPC tracking and resume data aggregation
- **Production Analytics**: Summary statistics, KPI calculations, and trend visualization with timezone-aware date filtering
- **Product Resume Tracking**: Per-product production tracking showing all color+variant combinations with status breakdown
- **Master Data Management**: Generic CRUD router for colors and variants with validation
- **Audit Logging**: Scan history tracking with filtering and pagination
- **Real-time Streaming**: Server-Sent Events for live dashboard updates
- **Health Monitoring**: Application and database health check endpoints

Key responsibilities:
- Backend: Secure authentication, RFID operations with scan sessions, helmet management with resume tracking, production analytics, trend visualization, master data CRUD, audit logging, SSE streaming
- Frontend: Authentication flows, session management, real-time monitoring, form validation, EventSource handling, dashboard components with interactive trend charts, product resume tracking, RFID scan session control

**Section sources**
- [auth.js:1-31](file://backend/lib/auth.js#L1-L31)
- [rfid.js:1-142](file://backend/routes/rfid.js#L1-L142)
- [helm.js:1-327](file://backend/routes/helm.js#L1-L327)
- [master.js:1-113](file://backend/routes/master.js#L1-L113)
- [HelmResumeTab.jsx:1-324](file://frontend/src/components/HelmResumeTab.jsx#L1-L324)
- [rfidStore.js:1-465](file://backend/lib/rfidStore.js#L1-L465)

## Architecture Overview
The runtime flow uses JWT tokens for stateless authentication with SSE for real-time data streaming. The frontend stores tokens in localStorage and includes them in subsequent requests, while SSE connections provide live updates without polling. Dashboard components now consume summary, trend, and resume endpoints for comprehensive production analytics with timezone-aware date processing. The new RFID scan session endpoint enables coordinated mode switching and scan actions in a single request.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Frontend as "React App"
participant Backend as "Express Server"
participant Database as "MariaDB"
participant MQTT as "MQTT Broker"
participant Store as "RFID Store"
Note over Browser,Database : Registration Flow
Browser->>Frontend : Submit registration form
Frontend->>Backend : POST /api/users
Backend->>Database : Create user with hashed password
Database-->>Backend : User created
Backend-->>Frontend : 201 Created {data}
Frontend-->>Browser : Show success message
Note over Browser,Database : Login Flow
Browser->>Frontend : Submit login form
Frontend->>Backend : POST /api/auth/login
Backend->>Database : Verify credentials
Database-->>Backend : User found
Backend->>Backend : Generate JWT token
Backend-->>Frontend : 200 OK {token, user}
Frontend->>Frontend : Store token in localStorage
Frontend-->>Browser : Redirect to dashboard
Note over Browser,Backend : Dashboard Analytics Loading
Frontend->>Backend : GET /api/helm/summary?sejak=...
Backend->>Database : Count by status + today's metrics
Database-->>Backend : Aggregated statistics
Backend-->>Frontend : 200 OK {summary data}
Frontend->>Backend : GET /api/helm/trend?hari=7&offset=-420
Backend->>Database : Group counts by date with timezone offset
Database-->>Backend : Daily trend data
Backend-->>Frontend : 200 OK {trend items}
Frontend->>Backend : GET /api/helm/resume
Backend->>Database : Aggregate by warna+varian+status
Database-->>Backend : Product resume data
Backend-->>Frontend : 200 OK {resume data}
Note over Browser,Backend : RFID Scan Session
Frontend->>Backend : POST /api/rfid/scan {mode, action}
Backend->>Store : applyScanSession(mode, action)
Store->>Store : Set record mode + scan command
Store-->>Backend : Session result
Backend->>MQTT : publishCommand()
Backend-->>Frontend : 200 OK {scan session result}
Note over Browser,Backend : SSE Connection
Frontend->>Backend : GET /api/rfid/events?token=...
Backend->>Backend : Add to SSE clients
Backend-->>Frontend : text/event-stream
Note over Browser,MQTT : RFID Scanning
MQTT->>Backend : ESP32 telemetry data
Backend->>Store : handleTelemetry()
Store->>Store : Update RFID store
Store-->>Frontend : Push snapshot via SSE
```

**Diagram sources**
- [LoginPage.jsx:23-42](file://frontend/src/pages/LoginPage.jsx#L23-L42)
- [auth.js:21-46](file://backend/routes/auth.js#L21-L46)
- [helm.js:77-168](file://backend/routes/helm.js#L77-L168)
- [rfid.js:100-120](file://backend/routes/rfid.js#L100-L120)
- [rfidStore.js:410-448](file://backend/lib/rfidStore.js#L410-L448)

## Authentication Endpoints

### POST /api/auth/login
Purpose: Authenticate users and return JWT tokens for session management.

- Method: POST
- URL pattern: /api/auth/login
- Authentication: None (public endpoint)
- Request body:
  - email: string — user's email address (required)
  - password: string — user's password (required)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object
      - token: string — JWT access token
      - user: object
        - id: number — user ID
        - nama: string — user's name
        - email: string — user's email
  - Error responses:
    - 400 Bad Request: Missing required fields
    - 401 Unauthorized: Invalid credentials
    - 503 Service Unavailable: Database or internal errors
- Example curl:
  ```bash
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email": "user@example.com", "password": "password123"}'
  ```

Expected success response:
```json
{
  "status": "ok",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "nama": "John Doe",
      "email": "user@example.com"
    }
  }
}
```

Error handling:
- Validates email and password presence
- Uses bcrypt for password comparison
- Returns appropriate HTTP status codes for different error scenarios
- Handles database connection issues gracefully

**Section sources**
- [auth.js:21-46](file://backend/routes/auth.js#L21-L46)

## User Management Endpoints

### GET /api/users
Purpose: Retrieve all users (excluding password fields).

- Method: GET
- URL pattern: /api/users
- Authentication: Not implemented (should be protected in production)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: array — list of user objects (without passwords)
  - Error responses:
    - 503 Service Unavailable: Database or internal errors
- Example curl:
  ```bash
  curl http://localhost:3000/api/users
  ```

Expected response:
```json
{
  "status": "ok",
  "data": [
    {
      "id": 1,
      "nama": "John Doe",
      "email": "john@example.com"
    },
    {
      "id": 2,
      "nama": "Jane Smith",
      "email": "jane@example.com"
    }
  ]
}
```

**Section sources**
- [users.js:65-72](file://backend/routes/users.js#L65-L72)

### GET /api/users/:id
Purpose: Retrieve a specific user by ID (excluding password field).

- Method: GET
- URL pattern: /api/users/:id
- Authentication: Not implemented (should be protected in production)
- Path parameters:
  - id: number — valid positive integer
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object — single user object (without password)
  - Error responses:
    - 400 Bad Request: Invalid ID format
    - 404 Not Found: User not found
    - 503 Service Unavailable: Database or internal errors
- Example curl:
  ```bash
  curl http://localhost:3000/api/users/1
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "id": 1,
    "nama": "John Doe",
    "email": "john@example.com"
  }
}
```

**Section sources**
- [users.js:74-92](file://backend/routes/users.js#L74-L92)

### POST /api/users
Purpose: Create a new user account with validated input.

- Method: POST
- URL pattern: /api/users
- Authentication: Not implemented (should be protected in production)
- Request body:
  - nama: string — user's full name (required, max 100 chars)
  - email: string — unique email address (required)
  - password: string — password (required, min 8 characters)
- Response schema:
  - Content-Type: application/json
  - Success response (201):
    - status: string — "ok"
    - data: object — created user object (without password)
  - Error responses:
    - 400 Bad Request: Validation errors or missing fields
    - 409 Conflict: Email already exists
    - 503 Service Unavailable: Database or internal errors
- Example curl:
  ```bash
  curl -X POST http://localhost:3000/api/users \
    -H "Content-Type: application/json" \
    -d '{"nama": "John Doe", "email": "john@example.com", "password": "securepass123"}'
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "id": 1,
    "nama": "John Doe",
    "email": "john@example.com"
  }
}
```

**Section sources**
- [users.js:94-111](file://backend/routes/users.js#L94-L111)

### PUT /api/users/:id
Purpose: Update an existing user with partial or complete data.

- Method: PUT
- URL pattern: /api/users/:id
- Authentication: Not implemented (should be protected in production)
- Path parameters:
  - id: number — valid positive integer
- Request body:
  - nama: string — optional, user's full name
  - email: string — optional, unique email address
  - password: string — optional, new password (min 8 characters)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object — updated user object (without password)
  - Error responses:
    - 400 Bad Request: Validation errors or no changes provided
    - 404 Not Found: User not found
    - 409 Conflict: Email already exists
    - 503 Service Unavailable: Database or internal errors
- Example curl:
  ```bash
  curl -X PUT http://localhost:3000/api/users/1 \
    -H "Content-Type: application/json" \
    -d '{"nama": "John Updated", "password": "newsecurepass123"}'
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "id": 1,
    "nama": "John Updated",
    "email": "john@example.com"
  }
}
```

**Section sources**
- [users.js:113-146](file://backend/routes/users.js#L113-L146)

### DELETE /api/users/:id
Purpose: Delete a user account permanently.

- Method: DELETE
- URL pattern: /api/users/:id
- Authentication: Not implemented (should be protected in production)
- Path parameters:
  - id: number — valid positive integer
- Response schema:
  - Success response (204): No content
  - Error responses:
    - 400 Bad Request: Invalid ID format
    - 404 Not Found: User not found
    - 503 Service Unavailable: Database or internal errors
- Example curl:
  ```bash
  curl -X DELETE http://localhost:3000/api/users/1
  ```

**Section sources**
- [users.js:148-167](file://backend/routes/users.js#L148-L167)

## RFID Operations Endpoints

All RFID endpoints require JWT authentication via Authorization header or query parameter for SSE connections.

### GET /api/rfid/data
Purpose: Retrieve current RFID scanner snapshot including last read tag, RSSI, PC count, and statistics.

- Method: GET
- URL pattern: /api/rfid/data
- Authentication: Required (Bearer token)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - rfid: string — last scanned EPC tag
    - rssi: number — signal strength
    - pc: number — packet count
    - scanMode: string — current scanning mode (single/multi/idle)
    - recordMode: string — recording mode (registrasi/finish_good/muat)
    - singlePending: boolean — pending single tag operation
    - commandSeq: number — command sequence number
    - lastScan: object — timestamp information
    - stats: object — scan statistics
  - Error responses:
    - 401 Unauthorized: Missing or invalid JWT token
- Example curl:
  ```bash
  curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/rfid/data
  ```

Expected response:
```json
{
  "rfid": "E200ABC123",
  "rssi": -45,
  "pc": 1234,
  "scanMode": "multi",
  "recordMode": "registrasi",
  "singlePending": false,
  "commandSeq": 42,
  "lastScan": {
    "time": "2024-01-15T10:30:00Z",
    "tag": "E200ABC123"
  },
  "stats": {
    "totalScans": 156,
    "uniqueTags": 89
  }
}
```

**Section sources**
- [rfid.js:50-53](file://backend/routes/rfid.js#L50-L53)

### POST /api/rfid/control
Purpose: Send control commands to RFID scanner device (mode switching, single tag operations).

- Method: POST
- URL pattern: /api/rfid/control
- Authentication: Required (Bearer token)
- Request body:
  - mode: string — scanner mode (single/multi/idle)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - success: boolean — operation result
    - mode: string — current scanner mode
    - single: boolean — single tag pending status
    - seq: number — command sequence number
    - message: string — operation message
  - Error responses:
    - 400 Bad Request: Invalid mode parameter
    - 409 Conflict: Mode conflict (e.g., single when in multi mode)
    - 401 Unauthorized: Missing or invalid JWT token
- Example curl:
  ```bash
  curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"mode": "single"}' http://localhost:3000/api/rfid/control
  ```

Expected response:
```json
{
  "success": true,
  "mode": "single",
  "single": true,
  "seq": 43,
  "message": "Mode switched to single successfully"
}
```

**Section sources**
- [rfid.js:73-96](file://backend/routes/rfid.js#L73-L96)

### POST /api/rfid/scan
Purpose: Execute RFID scanning operations with coordinated mode switching and scan actions in a single request. This endpoint combines record mode setting and scan command execution for streamlined scanning workflows.

- Method: POST
- URL pattern: /api/rfid/scan
- Authentication: Required (Bearer token)
- Request body:
  - mode: string — recording mode (registrasi/finish_good/muat) (required)
  - action: string — scan action (single/multi/idle) (required)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object
      - recordMode: string — current recording mode
      - scanMode: string — current scan mode
      - singlePending: boolean — single tag pending status
      - commandSeq: number — command sequence number
  - Error responses:
    - 400 Bad Request: Invalid recording mode or scan action
    - 401 Unauthorized: Missing or invalid JWT token
- Example curl:
  ```bash
  curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"mode": "registrasi", "action": "single"}' http://localhost:3000/api/rfid/scan
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "recordMode": "registrasi",
    "scanMode": "single",
    "singlePending": true,
    "commandSeq": 44
  }
}
```

Features:
- **Coordinated Operations**: Sets recording mode and executes scan action in a single request
- **Session Management**: Clears dedupe window and session scans for new scanning sessions
- **Mode Synchronization**: Ensures device doesn't use stale modes during scanning operations
- **Validation**: Validates both recording mode and scan action parameters
- **State Broadcasting**: Updates all connected SSE clients with new state

Usage patterns:
- Single tag scanning: `{"mode": "registrasi", "action": "single"}`
- Multi tag scanning: `{"mode": "finish_good", "action": "multi"}`
- Idle mode: `{"mode": "muat", "action": "idle"}`

**Updated** New endpoint for enhanced RFID scanning workflow coordination

**Section sources**
- [rfid.js:98-120](file://backend/routes/rfid.js#L98-L120)
- [rfidStore.js:410-448](file://backend/lib/rfidStore.js#L410-L448)

### POST /api/rfid/mode
Purpose: Set the recording mode for RFID operations (registration, finish good, loading).

- Method: POST
- URL pattern: /api/rfid/mode
- Authentication: Required (Bearer token)
- Request body:
  - mode: string — recording mode (registrasi/finish_good/muat)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object
      - mode: string — set recording mode
  - Error responses:
    - 400 Bad Request: Invalid recording mode
    - 401 Unauthorized: Missing or invalid JWT token
- Example curl:
  ```bash
  curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"mode": "registrasi"}' http://localhost:3000/api/rfid/mode
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "mode": "registrasi"
  }
}
```

**Section sources**
- [rfid.js:122-133](file://backend/routes/rfid.js#L122-L133)

### POST /api/rfid/reset
Purpose: Reset RFID scanner statistics and counters.

- Method: POST
- URL pattern: /api/rfid/reset
- Authentication: Required (Bearer token)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - success: boolean — operation result
    - message: string — confirmation message
  - Error responses:
    - 401 Unauthorized: Missing or invalid JWT token
- Example curl:
  ```bash
  curl -X POST -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/rfid/reset
  ```

Expected response:
```json
{
  "success": true,
  "message": "Statistik pembacaan dibersihkan"
}
```

**Section sources**
- [rfid.js:135-139](file://backend/routes/rfid.js#L135-L139)

## Helmet Registration Endpoints

All helmet endpoints require JWT authentication via Authorization header.

### GET /api/helm
Purpose: Retrieve helmet registrations with filtering and search capabilities.

- Method: GET
- URL pattern: /api/helm
- Authentication: Required (Bearer token)
- Query parameters:
  - status: string — filter by status (terdaftar/finish_good/keluar)
  - q: string — search by EPC (partial match, case-insensitive)
  - limit: number — results limit (1-1000, default 200)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: array — helmet records with full details
  - Error responses:
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -H "Authorization: Bearer YOUR_TOKEN" \
    "http://localhost:3000/api/helm?status=terdaftar&q=E200&limit=50"
  ```

Expected response:
```json
{
  "status": "ok",
  "data": [
    {
      "id": 1,
      "epc": "E200ABC123",
      "warna_id": 1,
      "varian_id": 1,
      "status": "terdaftar",
      "registeredBy": 1,
      "createdAt": "2024-01-15T10:30:00Z",
      "warna": {"id": 1, "nama": "Merah"},
      "varian": {"id": 1, "nama": "Type A"}
    }
  ]
}
```

**Section sources**
- [helm.js:54-75](file://backend/routes/helm.js#L54-L75)

### GET /api/helm/summary
Purpose: Get production summary statistics filtered by date range for dashboard KPI display with timezone-aware date filtering.

- Method: GET
- URL pattern: /api/helm/summary
- Authentication: Required (Bearer token)
- Query parameters:
  - sejak: string — start date (ISO format, defaults to today at midnight UTC)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object
      - total: number — total helmets across all statuses
      - terdaftar: number — registered count (pending QC)
      - finish_good: number — finished good count (ready for loading)
      - keluar: number — exited count (shipped out)
      - finishGoodHariIni: number — finished good count since specified date
      - keluarHariIni: number — exited count since specified date
  - Error responses:
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -H "Authorization: Bearer YOUR_TOKEN" \
    "http://localhost:3000/api/helm/summary?sejak=2024-01-15T00:00:00Z"
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "total": 156,
    "terdaftar": 89,
    "finish_good": 45,
    "keluar": 22,
    "finishGoodHariIni": 12,
    "keluarHariIni": 8
  }
}
```

Features:
- Timezone-aware date filtering using `startOfToday()` function
- Concurrent database queries for performance optimization
- Status-based aggregation with zero-filling for missing statuses
- Support for custom date ranges via ISO format timestamps
- Optimized SQL queries using Sequelize's `count()` with group operations

Usage in dashboard:
- Used by OverviewTab component to display KPI cards
- Provides real-time production metrics for dashboard visualization
- Supports timezone-aware date filtering for accurate daily counts
- Integrated with HelmDataTab for comprehensive production overview

**Updated** Enhanced with detailed timezone support and performance optimizations

**Section sources**
- [helm.js:77-105](file://backend/routes/helm.js#L77-L105)
- [OverviewTab.jsx:72-88](file://frontend/src/components/OverviewTab.jsx#L72-L88)
- [HelmDataTab.jsx:113-124](file://frontend/src/components/HelmDataTab.jsx#L113-L124)

### GET /api/helm/resume
Purpose: Get per-product production resume data showing all color+variant combinations with status breakdown for comprehensive production tracking.

- Method: GET
- URL pattern: /api/helm/resume
- Authentication: Required (Bearer token)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object
      - total: number — total helmets across all products
      - items: array — product resume data
        - warnaId: number — color ID
        - varianId: number — variant ID
        - warna: string — color name
        - varian: string — variant name
        - total: number — total helmets for this product combination
        - terdaftar: number — registered count
        - finishGood: number — finish good count
        - keluar: number — exited count
  - Error responses:
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/helm/resume
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "total": 156,
    "items": [
      {
        "warnaId": 1,
        "varianId": 1,
        "warna": "Merah",
        "varian": "Type A",
        "total": 45,
        "terdaftar": 20,
        "finishGood": 18,
        "keluar": 7
      },
      {
        "warnaId": 2,
        "varianId": 2,
        "warna": "Biru",
        "varian": "Type B",
        "total": 32,
        "terdaftar": 15,
        "finishGood": 12,
        "keluar": 5
      }
    ]
  }
}
```

Features:
- **Complete Product Coverage**: Shows all color+variant combinations even without production data
- **Status Breakdown**: Provides detailed status counts (terdaftar, finish_good, keluar) per product
- **Sorted Results**: Items sorted by total count (descending), then color name, then variant name
- **Zero-Filling**: Products without any helmets still appear with zero counts
- **Performance Optimization**: Concurrent queries for master data and grouped counts
- **Frontend Integration**: Used by HelmResumeTab component for product-level production tracking

Usage patterns:
- Production tracking dashboard for individual products
- Quality control monitoring by product combination
- Inventory analysis per color and variant
- Production efficiency metrics per product type

**New** Enhanced helmet production tracking with per-product resume data

**Section sources**
- [helm.js:107-168](file://backend/routes/helm.js#L107-L168)
- [HelmResumeTab.jsx:80-127](file://frontend/src/components/HelmResumeTab.jsx#L80-L127)
- [helm.js:82-84](file://frontend/src/lib/helm.js#L82-L84)

### GET /api/helm/trend
Purpose: Get daily production trend data for chart visualization with timezone-aware date grouping and comprehensive parameter validation.

- Method: GET
- URL pattern: /api/helm/trend
- Authentication: Required (Bearer token)
- Query parameters:
  - hari: number — number of days to show (1-90, default 7)
  - offset: number — timezone offset in minutes (-840 to 840, default 0)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object
      - hari: number — number of days requested
      - items: array — daily trend data
        - tanggal: string — date in ISO format (YYYY-MM-DD)
        - finishGood: number — finish good count for that day
        - keluar: number — exited count for that day
  - Error responses:
    - 400 Bad Request: Invalid hari or offset parameters (must be within specified ranges)
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -H "Authorization: Bearer YOUR_TOKEN" \
    "http://localhost:3000/api/helm/trend?hari=7&offset=-420"
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "hari": 7,
    "items": [
      {
        "tanggal": "2024-01-09",
        "finishGood": 5,
        "keluar": 3
      },
      {
        "tanggal": "2024-01-10",
        "finishGood": 8,
        "keluar": 6
      }
    ]
  }
}
```

Advanced Features:
- **Timezone-aware date grouping**: Uses `DATE_ADD(column, INTERVAL offset MINUTE)` for client timezone support
- **Parameter validation**: Strict range checking for hari (1-90) and offset (-840 to 840 minutes)
- **Automatic date range calculation**: Calculates local midnight based on client timezone offset
- **Zero-filling**: Ensures all dates in range are represented even with no activity
- **Performance optimization**: Concurrent queries for finish_good and keluar counts
- **SQL optimization**: Uses DATE functions with timezone adjustment for efficient grouping

Frontend Integration:
- Automatically calculates timezone offset using `-new Date().getTimezoneOffset()`
- Supports dynamic time range selection (7 or 30 days)
- Integrates with TrendChart component for interactive visualization
- Handles empty data states with appropriate messaging

**Updated** Enhanced with comprehensive timezone support, parameter validation, and performance optimizations

**Section sources**
- [helm.js:185-236](file://backend/routes/helm.js#L185-L236)
- [helm.js:158-179](file://backend/routes/helm.js#L158-L179)
- [helm.js:156-183](file://backend/routes/helm.js#L156-L183)
- [helm.js:76-80](file://frontend/src/lib/helm.js#L76-L80)
- [OverviewTab.jsx:95-105](file://frontend/src/components/OverviewTab.jsx#L95-L105)

### POST /api/helm
Purpose: Register a new helmet with EPC and master data references.

- Method: POST
- URL pattern: /api/helm
- Authentication: Required (Bearer token)
- Request body:
  - epc: string — EPC tag identifier (required, max 64 chars, uppercase)
  - warna_id: number — color reference (required)
  - varian_id: number — variant reference (required)
- Response schema:
  - Content-Type: application/json
  - Success response (201):
    - status: string — "ok"
    - data: object — created helmet record
  - Error responses:
    - 400 Bad Request: Missing or invalid EPC, warna_id, or varian_id
    - 409 Conflict: EPC already registered
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"epc": "E200ABC123", "warna_id": 1, "varian_id": 1}' \
    http://localhost:3000/api/helm
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "id": 1,
    "epc": "E200ABC123",
    "warna_id": 1,
    "varian_id": 1,
    "status": "terdaftar",
    "registeredBy": 1,
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

**Section sources**
- [helm.js:238-260](file://backend/routes/helm.js#L238-L260)

### PATCH /api/helm/:id
Purpose: Update helmet registration details including optional EPC field for label corrections.

- Method: PATCH
- URL pattern: /api/helm/:id
- Authentication: Required (Bearer token)
- Path parameters:
  - id: number — helmet ID (required, positive integer)
- Request body:
  - warna_id: number — new color reference (required)
  - varian_id: number — new variant reference (required)
  - epc: string — optional new EPC tag identifier for label corrections (max 64 chars, uppercase)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object — updated helmet record
  - Error responses:
    - 400 Bad Request: Invalid ID or missing required fields
    - 404 Not Found: Helmet not found
    - 409 Conflict: EPC already registered (when updating EPC)
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  # Update only color and variant
  curl -X PATCH -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"warna_id": 2, "varian_id": 3}' \
    http://localhost:3000/api/helm/1
  
  # Update color, variant, AND EPC for label correction
  curl -X PATCH -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"warna_id": 2, "varian_id": 3, "epc": "E200XYZ789"}' \
    http://localhost:3000/api/helm/1
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "id": 1,
    "epc": "E200XYZ789",
    "warna_id": 2,
    "varian_id": 3,
    "status": "terdaftar",
    "registeredBy": 1,
    "updatedAt": "2024-01-15T11:00:00Z"
  }
}
```

Features:
- **Optional EPC Field**: EPC can be included for label corrections or omitted for product-only updates
- **Label Correction Support**: When EPC is provided, validates uniqueness and format constraints
- **Flexible Updates**: Can update color, variant, and optionally EPC in a single request
- **Enhanced Error Handling**: Improved duplicate entry detection for EPC conflicts during updates
- **Backward Compatibility**: Existing usage patterns without EPC field continue to work

Usage patterns:
- Product correction: `{"warna_id": 2, "varian_id": 3}`
- Label correction: `{"warna_id": 2, "varian_id": 3, "epc": "E200XYZ789"}`
- Full update: `{"warna_id": 2, "varian_id": 3, "epc": "E200XYZ789"}`

**Updated** Enhanced with optional EPC field support for label corrections and improved error handling for duplicate entries

**Section sources**
- [helm.js:262-302](file://backend/routes/helm.js#L262-L302)

### DELETE /api/helm/:id
Purpose: Delete helmet registration with expanded permissions allowing deletion in any status.

- Method: DELETE
- URL pattern: /api/helm/:id
- Authentication: Required (Bearer token)
- Path parameters:
  - id: number — helmet ID (required, positive integer)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object
      - id: number — deleted helmet ID
  - Error responses:
    - 400 Bad Request: Invalid ID format
    - 404 Not Found: Helmet not found
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -X DELETE -H "Authorization: Bearer YOUR_TOKEN" \
    http://localhost:3000/api/helm/1
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {
    "id": 1
  }
}
```

Features:
- **Expanded Deletion Permissions**: Helmets can now be deleted regardless of their status (terdaftar, finish_good, or keluar)
- **No Status Restrictions**: Removed previous restriction that only allowed deletion of helmets in 'terdaftar' status
- **Direct Deletion**: Immediate removal from database without status validation
- **Consistent Error Handling**: Maintains standard error response format for various failure scenarios

Usage patterns:
- Any status deletion: `DELETE /api/helm/{id}`
- Bulk deletion: Multiple DELETE requests for different helmet IDs

**Updated** Expanded deletion permissions allowing helmets in any status to be deleted

**Section sources**
- [helm.js:304-324](file://backend/routes/helm.js#L304-L324)

## Master Data Management Endpoints

All master data endpoints use a generic CRUD router and require JWT authentication.

### GET /api/warna
Purpose: Retrieve all color entries from master data.

- Method: GET
- URL pattern: /api/warna
- Authentication: Required (Bearer token)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: array — color records sorted by name
  - Error responses:
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/warna
  ```

Expected response:
```json
{
  "status": "ok",
  "data": [
    {"id": 1, "nama": "Merah"},
    {"id": 2, "nama": "Biru"},
    {"id": 3, "nama": "Hijau"}
  ]
}
```

**Section sources**
- [master.js:32-40](file://backend/routes/master.js#L32-L40)

### POST /api/warna
Purpose: Create a new color entry in master data.

- Method: POST
- URL pattern: /api/warna
- Authentication: Required (Bearer token)
- Request body:
  - nama: string — color name (required, max 50 chars)
- Response schema:
  - Content-Type: application/json
  - Success response (201):
    - status: string — "ok"
    - data: object — created color record
  - Error responses:
    - 400 Bad Request: Missing or invalid name
    - 409 Conflict: Color already exists
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"nama": "Kuning"}' http://localhost:3000/api/warna
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {"id": 4, "nama": "Kuning"}
}
```

**Section sources**
- [master.js:42-56](file://backend/routes/master.js#L42-L56)

### PUT /api/warna/:id
Purpose: Update an existing color entry in master data.

- Method: PUT
- URL pattern: /api/warna/:id
- Authentication: Required (Bearer token)
- Path parameters:
  - id: number — color ID (required, positive integer)
- Request body:
  - nama: string — new color name (required, max 50 chars)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object — updated color record
  - Error responses:
    - 400 Bad Request: Invalid ID or missing name
    - 404 Not Found: Color not found
    - 409 Conflict: Name already exists
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -X PUT -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"nama": "Merah Muda"}' http://localhost:3000/api/warna/1
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {"id": 1, "nama": "Merah Muda"}
}
```

**Section sources**
- [master.js:58-83](file://backend/routes/master.js#L58-L83)

### DELETE /api/warna/:id
Purpose: Delete a color entry from master data.

- Method: DELETE
- URL pattern: /api/warna/:id
- Authentication: Required (Bearer token)
- Path parameters:
  - id: number — color ID (required, positive integer)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object
      - id: number — deleted color ID
  - Error responses:
    - 400 Bad Request: Invalid ID format
    - 404 Not Found: Color not found
    - 409 Conflict: Color still used by helmet data
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -X DELETE -H "Authorization: Bearer YOUR_TOKEN" \
    http://localhost:3000/api/warna/1
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {"id": 1}
}
```

**Section sources**
- [master.js:85-109](file://backend/routes/master.js#L85-L109)

### GET /api/varian
Purpose: Retrieve all variant entries from master data.

- Method: GET
- URL pattern: /api/varian
- Authentication: Required (Bearer token)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: array — variant records sorted by name
  - Error responses:
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/varian
  ```

Expected response:
```json
{
  "status": "ok",
  "data": [
    {"id": 1, "nama": "Type A"},
    {"id": 2, "nama": "Type B"},
    {"id": 3, "nama": "Type C"}
  ]
}
```

**Section sources**
- [master.js:32-40](file://backend/routes/master.js#L32-L40)

### POST /api/varian
Purpose: Create a new variant entry in master data.

- Method: POST
- URL pattern: /api/varian
- Authentication: Required (Bearer token)
- Request body:
  - nama: string — variant name (required, max 100 chars)
- Response schema:
  - Content-Type: application/json
  - Success response (201):
    - status: string — "ok"
    - data: object — created variant record
  - Error responses:
    - 400 Bad Request: Missing or invalid name
    - 409 Conflict: Variant already exists
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"nama": "Type D"}' http://localhost:3000/api/varian
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {"id": 4, "nama": "Type D"}
}
```

**Section sources**
- [master.js:42-56](file://backend/routes/master.js#L42-L56)

### PUT /api/varian/:id
Purpose: Update an existing variant entry in master data.

- Method: PUT
- URL pattern: /api/varian/:id
- Authentication: Required (Bearer token)
- Path parameters:
  - id: number — variant ID (required, positive integer)
- Request body:
  - nama: string — new variant name (required, max 100 chars)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object — updated variant record
  - Error responses:
    - 400 Bad Request: Invalid ID or missing name
    - 404 Not Found: Variant not found
    - 409 Conflict: Name already exists
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -X PUT -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"nama": "Type E"}' http://localhost:3000/api/varian/1
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {"id": 1, "nama": "Type E"}
}
```

**Section sources**
- [master.js:58-83](file://backend/routes/master.js#L58-L83)

### DELETE /api/varian/:id
Purpose: Delete a variant entry from master data.

- Method: DELETE
- URL pattern: /api/varian/:id
- Authentication: Required (Bearer token)
- Path parameters:
  - id: number — variant ID (required, positive integer)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: object
      - id: number — deleted variant ID
  - Error responses:
    - 400 Bad Request: Invalid ID format
    - 404 Not Found: Variant not found
    - 409 Conflict: Variant still used by helmet data
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -X DELETE -H "Authorization: Bearer YOUR_TOKEN" \
    http://localhost:3000/api/varian/1
  ```

Expected response:
```json
{
  "status": "ok",
  "data": {"id": 1}
}
```

**Section sources**
- [master.js:85-109](file://backend/routes/master.js#L85-L109)

## Audit Log Access Endpoints

### GET /api/scan-log
Purpose: Retrieve scan history logs with filtering and pagination.

- Method: GET
- URL pattern: /api/scan-log
- Authentication: Required (Bearer token)
- Query parameters:
  - mode: string — filter by scan mode (registrasi/finish_good/muat)
  - hasil: string — filter by result (berhasil/gagal)
  - limit: number — results limit (1-500, default 50)
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - data: array — scan log records ordered by ID descending
  - Error responses:
    - 401 Unauthorized: Missing or invalid JWT token
    - 503 Service Unavailable: Database errors
- Example curl:
  ```bash
  curl -H "Authorization: Bearer YOUR_TOKEN" \
    "http://localhost:3000/api/scan-log?mode=registrasi&hasil=berhasil&limit=100"
  ```

Expected response:
```json
{
  "status": "ok",
  "data": [
    {
      "id": 156,
      "epc": "E200ABC123",
      "mode": "registrasi",
      "hasil": "berhasil",
      "timestamp": "2024-01-15T10:30:00Z",
      "userId": 1
    }
  ]
}
```

**Section sources**
- [scanLog.js:10-29](file://backend/routes/scanLog.js#L10-L29)

## Health Check Endpoints

### GET /api/health
Purpose: Basic application health check for monitoring systems.

- Method: GET
- URL pattern: /api/health
- Authentication: None
- Response schema:
  - Content-Type: application/json
  - Body:
    - status: string — expected value "ok"
- Status codes:
  - 200 OK: Application is running
  - 5xx: Internal server errors
- Example curl:
  ```bash
  curl http://localhost:3000/api/health
  ```

Expected response:
```json
{
  "status": "ok"
}
```

**Section sources**
- [app.js:18-20](file://backend/app.js#L18-L20)

### GET /api/health/database
Purpose: Comprehensive health check including database connectivity verification.

- Method: GET
- URL pattern: /api/health/database
- Authentication: None
- Response schema:
  - Content-Type: application/json
  - Success response (200):
    - status: string — "ok"
    - database: string — "connected"
  - Error response (503):
    - status: string — "error"
    - database: string — "disconnected"
    - message: string — error details
- Status codes:
  - 200 OK: Database connection successful
  - 503 Service Unavailable: Database connection failed
- Example curl:
  ```bash
  curl http://localhost:3000/api/health/database
  ```

Expected success response:
```json
{
  "status": "ok",
  "database": "connected"
}
```

**Section sources**
- [app.js:22-29](file://backend/app.js#L22-L29)

### GET /api/hello
Purpose: Simple connectivity test endpoint returning a greeting message.

- Method: GET
- URL pattern: /api/hello
- Authentication: None
- Response schema:
  - Content-Type: application/json
  - Body:
    - message: string — greeting message
- Status codes:
  - 200 OK: Endpoint accessible
- Example curl:
  ```bash
  curl http://localhost:3000/api/hello
  ```

Expected response:
```json
{
  "message": "Halo dari Express!"
}
```

**Section sources**
- [app.js:31-33](file://backend/app.js#L31-L33)

## Real-Time Streaming with SSE

### GET /api/rfid/events
Purpose: Establish Server-Sent Events connection for real-time RFID data streaming.

- Method: GET
- URL pattern: /api/rfid/events
- Authentication: Required (token via query parameter due to EventSource limitations)
- Query parameters:
  - token: string — JWT token (required, passed via query parameter)
- Response headers:
  - Content-Type: text/event-stream
  - Cache-Control: no-store
  - Connection: keep-alive
  - X-Accel-Buffering: no
- Response format:
  - Initial frame: Current snapshot data
  - Subsequent frames: Real-time updates on RFID state changes
  - Ping frames: Keep-alive messages every 20 seconds
  - Retry directive: Automatic reconnection after 2 seconds
- Event types:
  - data: JSON payload containing RFID snapshot
  - ping: Keep-alive marker
- Error handling:
  - Client disconnection automatically removes from SSE clients
  - Malformed frames are ignored to maintain stream stability
  - Connection cleanup on client close event

Example EventSource connection:
```javascript
const source = new EventSource('/api/rfid/events?token=' + getToken())

source.onmessage = (event) => {
  const snapshot = JSON.parse(event.data)
  // Update UI with new RFID data
  updateDashboard(snapshot)
}

source.onerror = () => {
  console.error('SSE connection error')
}
```

Expected event stream:
```
retry: 2000

data: {"rfid":"E200ABC123","rssi":-45,"pc":1234,"scanMode":"multi","recordMode":"registrasi","singlePending":false,"commandSeq":42,"lastScan":{"time":"2024-01-15T10:30:00Z","tag":"E200ABC123"},"stats":{"totalScans":156,"uniqueTags":89}}

: ping

data: {"rfid":"E200DEF456","rssi":-42,"pc":1235,"scanMode":"multi","recordMode":"registrasi","singlePending":false,"commandSeq":43,"lastScan":{"time":"2024-01-15T10:30:05Z","tag":"E200DEF456"},"stats":{"totalScans":157,"uniqueTags":90}}
```

**Section sources**
- [rfid.js:55-71](file://backend/routes/rfid.js#L55-L71)
- [rfid.js:39-47](file://backend/routes/rfid.js#L39-L47)

## Client-Side Integration

### Authentication Flow
The React frontend implements a complete authentication flow with JWT token management and SSE support.

```mermaid
flowchart TD
Start(["Component Mount"]) --> CheckSession{"Check localStorage"}
CheckSession --> |Has Token| NavigateDashboard["Navigate to Dashboard"]
CheckSession --> |No Token| ShowLogin["Show Login Form"]
ShowLogin --> SubmitForm["Submit Login Form"]
SubmitForm --> APICall["POST /api/auth/login"]
APICall --> ResponseOK{"Response OK?"}
ResponseOK --> |Yes| SaveToken["Save token to localStorage"]
ResponseOK --> |No| ShowError["Display error message"]
SaveToken --> NavigateDashboard
NavigateDashboard --> ConnectSSE["Connect to /api/rfid/events?token=..."]
NavigateDashboard --> LoadDashboard["Load Summary, Trend & Resume Data"]
LoadDashboard --> FetchSummary["GET /api/helm/summary"]
LoadDashboard --> FetchTrend["GET /api/helm/trend"]
LoadDashboard --> FetchResume["GET /api/helm/resume"]
FetchSummary --> DisplayKPI["Display KPI Cards"]
FetchTrend --> RenderChart["Render Trend Chart"]
FetchResume --> DisplayResume["Display Product Resume"]
ConnectSSE --> HandleEvents["Handle real-time events"]
```

**Diagram sources**
- [LoginPage.jsx:14-42](file://frontend/src/pages/LoginPage.jsx#L14-42)
- [OverviewTab.jsx:72-105](file://frontend/src/components/OverviewTab.jsx#L72-105)
- [HelmResumeTab.jsx:108-127](file://frontend/src/components/HelmResumeTab.jsx#L108-127)

### Dashboard Analytics Integration
The dashboard components now fetch summary statistics, trend data, and resume data for comprehensive production analytics with timezone-aware processing.

```mermaid
flowchart TD
Dashboard["Dashboard Page"] --> OverviewTab["Overview Tab Component"]
Dashboard --> HelmResumeTab["Helm Resume Tab Component"]
OverviewTab --> FetchSummary["fetchSummary()"]
OverviewTab --> FetchTrend["fetchTrend(hari)"]
HelmResumeTab --> FetchResume["fetchHelmResume()"]
FetchSummary --> APISummary["GET /api/helm/summary?sejak=..."]
FetchTrend --> APITrend["GET /api/helm/trend?hari=&offset=..."]
FetchResume --> APIResume["GET /api/helm/resume"]
APISummary --> KPIDisplay["KPI Cards Display"]
APITrend --> TrendChart["Trend Chart Rendering"]
APIResume --> ResumeTable["Product Resume Table"]
KPIDisplay --> Stats["Total, Terdaftar, Finish Good, Keluar"]
Stats --> TodayStats["Today's Finish Good & Keluar"]
TrendChart --> BarChart["Daily Production Bars"]
BarChart --> Interactive["Hover Tooltips & Legend"]
ResumeTable --> ProductBreakdown["Per-Product Status Breakdown"]
ProductBreakdown --> CompositionBars["Visual Composition Bars"]
```

**Diagram sources**
- [OverviewTab.jsx:72-105](file://frontend/src/components/OverviewTab.jsx#L72-105)
- [HelmResumeTab.jsx:80-127](file://frontend/src/components/HelmResumeTab.jsx#L80-127)
- [helm.js:72-84](file://frontend/src/lib/helm.js#L72-84)
- [TrendChart.jsx:76-227](file://frontend/src/components/TrendChart.jsx#L76-227)

### RFID Scan Session Integration
The scan page now uses the new /api/rfid/scan endpoint for coordinated scanning operations.

```mermaid
flowchart TD
ScanPage["Scan Page"] --> StartScan["Start Scan Button"]
StartScan --> APICall["POST /api/rfid/scan {mode, action}"]
APICall --> ValidateRequest{"Valid Request?"}
ValidateRequest --> |Invalid| ShowError["Show validation error"]
ValidateRequest --> |Valid| ProcessSession["applyScanSession()"]
ProcessSession --> SetMode["Set Record Mode"]
ProcessMode --> ClearSession["Clear Session Scans"]
ClearSession --> SetAction["Set Scan Action"]
SetAction --> PublishCommand["publishCommand()"]
PublishCommand --> BroadcastUpdate["Broadcast to SSE Clients"]
BroadcastUpdate --> UpdateUI["Update UI with new state"]
```

**Diagram sources**
- [rfid.js:98-120](file://backend/routes/rfid.js#L98-120)
- [rfidStore.js:410-448](file://backend/lib/rfidStore.js#L410-448)
- [rfid.js:11-14](file://frontend/src/lib/rfid.js#L11-14)

### Registration Flow
User registration with form validation and API integration.

```mermaid
flowchart TD
Start(["Registration Page"]) --> FillForm["Fill Registration Form"]
FillForm --> ValidateForm{"Validate Form"}
ValidateForm --> |Invalid| ShowValidation["Show validation errors"]
ValidateForm --> |Valid| SubmitForm["Submit to API"]
SubmitForm --> APICall["POST /api/users"]
APICall --> ResponseOK{"Response OK?"}
ResponseOK --> |Yes| ShowSuccess["Show success message"]
ResponseOK --> |No| ShowError["Display error message"]
ShowSuccess --> RedirectLogin["Redirect to Login"]
```

**Diagram sources**
- [RegisterPage.jsx:19-53](file://frontend/src/pages/RegisterPage.jsx#L19-53)

### Session Management
The frontend uses localStorage to persist authentication tokens and user data with automatic SSE connection handling.

Key features:
- Token storage and retrieval from localStorage
- Automatic navigation based on authentication state
- Form validation before API calls
- Error handling and user feedback
- EventSource connection management with automatic reconnection
- SSE token passing via query parameter
- **Enhanced**: Dashboard data fetching with summary, trend, and resume endpoints including timezone-aware processing
- **Enhanced**: Timezone-aware trend data processing for accurate daily charts with automatic offset calculation
- **Enhanced**: RFID scan session coordination with single-request mode switching and scan actions

**Section sources**
- [LoginPage.jsx:1-110](file://frontend/src/pages/LoginPage.jsx#L1-110)
- [RegisterPage.jsx:1-175](file://frontend/src/pages/RegisterPage.jsx#L1-175)
- [session.js:1-20](file://frontend/src/lib/session.js#L1-20)
- [api.js:1-37](file://frontend/src/lib/api.js#L1-37)
- [rfid.js:1-39](file://frontend/src/lib/rfid.js#L1-39)
- [helm.js:72-84](file://frontend/src/lib/helm.js#L72-84)
- [OverviewTab.jsx:72-105](file://frontend/src/components/OverviewTab.jsx#L72-105)
- [HelmResumeTab.jsx:108-127](file://frontend/src/components/HelmResumeTab.jsx#L108-127)

## Security Considerations

### Password Security
- Passwords are hashed using bcrypt with 10 salt rounds
- Passwords are never returned in API responses
- Input validation ensures minimum password length requirements

### JWT Implementation
- Tokens include user ID, email, and name
- Configurable expiration time via environment variables
- Secret key validation prevents unauthorized token generation
- SSE connections support token passing via query parameter for EventSource compatibility

### Input Validation
- Email validation with lowercase normalization
- Name field validation with length constraints
- Password strength requirements enforced
- EPC validation with uppercase conversion and length limits
- Master data validation with configurable maximum lengths
- **Enhanced**: Trend parameter validation with strict range checking (hari: 1-90, offset: -840 to 840)
- **Enhanced**: RFID scan session parameter validation for recording modes and scan actions
- **Enhanced**: PATCH endpoint EPC validation for label corrections with optional field support

### Database Security
- Sequelize ORM used for parameterized queries
- Unique constraints on email addresses and master data names
- Proper error handling for database operations
- Foreign key constraint protection for master data deletion
- **Enhanced**: Timezone-safe date queries with DATE_ADD for trend calculations
- **Enhanced**: Product resume aggregation with proper JOIN operations
- **Enhanced**: EPC uniqueness validation for PATCH operations with improved duplicate detection

### Authentication Middleware
- All operational endpoints protected by requireAuth middleware
- Token extraction from Authorization header or query parameter
- Graceful handling of missing or invalid tokens
- User context injection into request objects

**Section sources**
- [auth.js:1-31](file://backend/lib/auth.js#L1-31)
- [auth.js:9-19](file://backend/routes/auth.js#L9-19)
- [users.js:23-63](file://backend/routes/users.js#L23-63)
- [master.js:11-23](file://backend/routes/master.js#L11-23)
- [helm.js:185-191](file://backend/routes/helm.js#L185-191)
- [rfid.js:17](file://backend/routes/rfid.js#L17)

## Error Handling Patterns

### Standard Error Response Format
All API endpoints follow a consistent error response format:
```json
{
  "status": "error",
  "message": "Descriptive error message"
}
```

### HTTP Status Codes
- 200 OK: Successful operation
- 201 Created: Resource successfully created
- 204 No Content: Successful deletion
- 400 Bad Request: Invalid input or missing required fields
- 401 Unauthorized: Invalid credentials or missing authentication
- 404 Not Found: Resource not found
- 409 Conflict: Duplicate resource or business rule violation
- 503 Service Unavailable: Database or internal server errors

### Custom Error Types
- SequelizeUniqueConstraintError: Returns 409 for duplicate emails or master data
- SequelizeForeignKeyConstraintError: Returns 409 for referenced data deletion attempts
- SequelizeValidationError: Returns 400 with validation messages
- Generic errors: Return 503 with error details

### RFID-Specific Errors
- Invalid mode parameters: 400 Bad Request
- Mode conflicts: 409 Conflict
- Authentication failures: 401 Unauthorized
- **Enhanced**: Scan session validation errors for invalid recording modes or scan actions

### Helmet-Specific Errors
- EPC validation errors: 400 Bad Request
- Master data reference errors: 400 Bad Request
- Status-based deletion restrictions: 409 Conflict
- **Enhanced**: Trend parameter validation errors: 400 Bad Request (invalid hari or offset)
- **Enhanced**: PATCH endpoint duplicate EPC detection with improved error handling for label corrections

**Section sources**
- [errors.js:1-20](file://backend/lib/errors.js#L1-20)
- [users.js:94-167](file://backend/routes/users.js#L94-167)
- [rfid.js:73-139](file://backend/routes/rfid.js#L73-139)
- [helm.js:185-191](file://backend/routes/helm.js#L185-191)

## Troubleshooting Guide

### Common Issues and Solutions

#### Authentication Problems
- **Issue**: Login fails with invalid credentials
  - **Solution**: Verify email and password match registered user
  - **Debug**: Check backend logs for bcrypt comparison results

- **Issue**: JWT token not working
  - **Solution**: Ensure JWT_SECRET environment variable is set
  - **Debug**: Verify token expiration and signature validation

- **Issue**: SSE connection rejected
  - **Solution**: Ensure token is passed via query parameter for EventSource
  - **Debug**: Check network tab for 401 responses

#### Dashboard Analytics Issues
- **Issue**: Summary data not loading
  - **Solution**: Check /api/helm/summary endpoint availability and database connectivity
  - **Debug**: Verify helmet table structure and timezone configuration

- **Issue**: Trend chart shows empty data
  - **Solution**: Verify timezone offset parameter and date range calculations
  - **Debug**: Test /api/helm/trend endpoint with correct hari and offset parameters
  - **Debug**: Check browser timezone settings and offset calculation

- **Issue**: KPI cards display incorrect values
  - **Solution**: Ensure since parameter is properly formatted ISO date
  - **Debug**: Test summary endpoint directly with curl and verify date parsing

- **Issue**: Trend data shows wrong dates
  - **Solution**: Verify timezone offset is correctly calculated from client
  - **Debug**: Check `-new Date().getTimezoneOffset()` calculation and offset range validation

- **Issue**: Resume data not loading or incomplete
  - **Solution**: Check /api/helm/resume endpoint availability and master data setup
  - **Debug**: Verify warna and varian tables have data, check database connectivity
  - **Debug**: Test resume endpoint directly with curl to verify product combinations

#### RFID Operations Failures
- **Issue**: Control commands not applied
  - **Solution**: Verify MQTT bridge is running and ESP32 is connected
  - **Debug**: Check MQTT broker logs and device connectivity

- **Issue**: SSE stream disconnects frequently
  - **Solution**: Check network stability and proxy configurations
  - **Debug**: Monitor browser network tab for connection drops

- **Issue**: Scan session endpoint returns validation errors
  - **Solution**: Verify recording mode and scan action parameters are valid
  - **Debug**: Check supported modes (registrasi/finish_good/muat) and actions (single/multi/idle)
  - **Debug**: Verify JWT token is included in Authorization header

- **Issue**: Scan session doesn't update device mode
  - **Solution**: Ensure MQTT bridge is functioning and device is online
  - **Debug**: Check publishCommand() calls and MQTT broker logs

#### Helmet Registration Errors
- **Issue**: EPC already registered error
  - **Solution**: Use different EPC or check existing registrations
  - **Debug**: Query existing helmets by EPC pattern

- **Issue**: Master data reference errors
  - **Solution**: Verify warna_id and varian_id exist in master tables
  - **Debug**: Check master data endpoints for available options

- **Issue**: PATCH endpoint returns duplicate EPC error
  - **Solution**: Check if the new EPC already exists in another helmet record
  - **Debug**: Query helmets by EPC pattern to identify conflicts
  - **Debug**: Verify EPC format and uniqueness constraints

- **Issue**: DELETE endpoint fails unexpectedly
  - **Solution**: Verify helmet ID is valid and exists in database
  - **Debug**: Check helmet existence before attempting deletion
  - **Debug**: Note that helmets can now be deleted in any status

#### API Request Failures
- **Issue**: CORS errors in development
  - **Solution**: Configure Vite dev server proxy for /api routes
  - **Debug**: Check network tab for request/response details

- **Issue**: Authentication header not sent
  - **Solution**: Ensure Authorization header includes Bearer token
  - **Debug**: Inspect request headers in browser developer tools

#### Performance Issues
- **Issue**: Slow dashboard loading times
  - **Solution**: Implement caching for summary, trend, and resume endpoints
  - **Debug**: Monitor database query performance and optimize complex aggregations

- **Issue**: High memory usage with many SSE connections
  - **Solution**: Implement connection pooling and cleanup mechanisms
  - **Debug**: Monitor active SSE connections and implement timeout handling

- **Issue**: Resume endpoint slow with large datasets
  - **Solution**: Optimize product combination queries and consider pagination
  - **Debug**: Monitor database query performance for GROUP BY operations

### Development Setup
- Ensure both frontend and backend services are running
- Verify environment variables are properly configured
- Check database connectivity and migrations
- Confirm MQTT broker is running for RFID operations
- Test SSE connections in browser developer tools
- **Enhanced**: Test summary, trend, and resume endpoints with various timezone offsets for accurate dashboard functionality
- **Enhanced**: Test RFID scan session endpoint with different mode and action combinations
- **Enhanced**: Test PATCH endpoint with optional EPC field for label correction scenarios
- **Enhanced**: Test DELETE endpoint with helmets in different statuses to verify expanded permissions

**Section sources**
- [database.js:28-45](file://backend/config/database.js#L28-45)
- [app.js:32-36](file://backend/app.js#L32-36)
- [auth.js:1-31](file://backend/lib/auth.js#L1-31)
- [helm.js:185-191](file://backend/routes/helm.js#L185-191)
- [rfid.js:98-120](file://backend/routes/rfid.js#L98-120)

## Conclusion
The API system provides a comprehensive foundation for RFID operations with enhanced scan session capabilities, helmet registration workflows with resume tracking, master data management, audit log access, and production analytics with robust security measures, proper error handling, and production-ready health monitoring. The JWT-based authentication ensures secure stateless sessions, while the real-time SSE streaming enables live dashboard updates without polling overhead. Advanced analytics endpoints provide timezone-aware production statistics, trend visualization, and per-product resume tracking for comprehensive dashboard insights.

Key features implemented:
- **Complete RFID Operations**: Scanner control, mode switching, scan sessions with coordinated operations, statistics reset, and real-time monitoring
- **Enhanced Scan Sessions**: Single-request mode switching and scan action execution with session management
- **Helmet Registration Workflow**: Full CRUD operations with EPC tracking, master data integration, and resume data aggregation
- **Production Analytics**: Summary statistics, trend visualization, and per-product resume tracking with timezone-aware date filtering
- **Product Resume Tracking**: Comprehensive per-product production tracking showing all color+variant combinations with status breakdown
- **Timezone-Aware Trends**: Daily production trend data with client timezone support and parameter validation
- **Master Data Management**: Generic CRUD router for colors and variants with validation and referential integrity
- **Audit Logging**: Scan history tracking with filtering and pagination capabilities
- **Real-Time Streaming**: Server-Sent Events for live dashboard updates with automatic reconnection
- **Production Security**: JWT authentication, input validation, and comprehensive error handling
- **Enhanced PATCH Operations**: Optional EPC field support for label corrections with improved duplicate detection
- **Expanded Deletion Permissions**: Helmets can now be deleted regardless of their status for flexible data management

For production deployment, consider implementing:
- Rate limiting for authentication and critical endpoints
- HTTPS enforcement across all endpoints
- Additional middleware for request logging and monitoring
- API versioning strategy for backward compatibility
- Comprehensive testing coverage for all endpoints
- Load balancing considerations for SSE connections
- Redis or similar for distributed SSE client management
- Circuit breakers for external dependencies like MQTT broker
- **Enhanced**: Caching layer for summary, trend, and resume endpoints to reduce database load
- **Enhanced**: Performance monitoring for dashboard data aggregation queries
- **Enhanced**: Timezone-aware caching strategies for analytics endpoints
- **Enhanced**: Connection pooling optimization for high-concurrency scenarios
- **Enhanced**: Scan session rate limiting to prevent device overload
- **Enhanced**: Product resume query optimization for large datasets
- **Enhanced**: PATCH endpoint caching for label correction operations
- **Enhanced**: Deletion permission auditing for compliance tracking