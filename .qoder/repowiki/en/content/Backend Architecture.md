# Backend Architecture

<cite>
**Referenced Files in This Document**
- [app.js](file://backend/app.js)
- [package.json](file://backend/package.json)
- [database.js](file://backend/config/database.js)
- [migrate.js](file://backend/scripts/migrate.js)
- [auth.js](file://backend/lib/auth.js)
- [errors.js](file://backend/lib/errors.js)
- [mqttBridge.js](file://backend/lib/mqttBridge.js)
- [rfidStore.js](file://backend/lib/rfidStore.js)
- [helmService.js](file://backend/lib/helmService.js)
- [auth.js](file://backend/routes/auth.js)
- [users.js](file://backend/routes/users.js)
- [helm.js](file://backend/routes/helm.js)
- [rfid.js](file://backend/routes/rfid.js)
- [master.js](file://backend/routes/master.js)
- [scanLog.js](file://backend/routes/scanLog.js)
- [user.js](file://backend/models/user.js)
- [helm.js](file://backend/models/helm.js)
- [scanLog.js](file://backend/models/scanLog.js)
- [index.js](file://backend/models/index.js)
- [create-users.js](file://backend/database/migrations/20261201100114-create-users.js)
- [create-helm-tables.js](file://backend/database/migrations/20261205100000-create-helm-tables.js)
- [OverviewTab.jsx](file://frontend/src/components/OverviewTab.jsx)
- [helm.js](file://frontend/src/lib/helm.js)
</cite>

## Update Summary
**Changes Made**
- Enhanced RFID scanning workflow with new POST /api/rfid/scan endpoint supporting record mode selection and scan initiation
- Improved session management in rfidStore.js with applyScanSession function for better state control
- Added new GET /api/helm/resume endpoint for helmet production data aggregation by color and variant combinations
- Updated RFID route definitions to support combined mode and action commands in single requests
- Enhanced helmet analytics endpoints with comprehensive production tracking capabilities

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [MQTT Broker Integration](#mqtt-broker-integration)
6. [RFID State Management](#rfid-state-management)
7. [Helmet Registration Service](#helmet-registration-service)
8. [Authentication System](#authentication-system)
9. [User Management API](#user-management-api)
10. [Master Data Management](#master-data-management)
11. [Real-time Communication](#real-time-communication)
12. [Analytics and Dashboard Endpoints](#analytics-and-dashboard-endpoints)
13. [Database Layer Architecture](#database-layer-architecture)
14. [Migration System](#migration-system)
15. [Error Handling Strategy](#error-handling-strategy)
16. [Dependency Analysis](#dependency-analysis)
17. [Performance Considerations](#performance-considerations)
18. [Security Considerations](#security-considerations)
19. [Troubleshooting Guide](#troubleshooting-guide)
20. [Conclusion](#conclusion)

## Introduction
This document describes the Express.js backend architecture with comprehensive MQTT broker integration, RFID state management, and helmet tracking capabilities. The application includes server initialization, middleware configuration (including JSON parsing), modular route definitions, environment variable usage via dotenv, request handling flow, centralized error handling strategies, database connection management, schema migration capabilities, and real-time communication through MQTT and SSE. The backend now features a complete helmet tracking system with RFID scanning, enhanced workflow management with session-based operations, real-time device communication, and advanced analytics endpoints including production data aggregation for dashboard visualization.

## Project Structure
The backend is a Node.js application using Express 5 with ES modules and comprehensive MQTT integration. The entry point is app.js, which initializes the Express application, configures middleware, defines routes for health checks and all business logic, manages database connections, starts MQTT bridge, and begins the HTTP server. Dependencies include MQTT client, authentication packages like JWT and bcrypt alongside database-related packages.

```mermaid
graph TB
A["backend/app.js"] --> B["Express App Instance"]
A --> C["Middleware: express.json()"]
A --> D["Route: GET /api/health"]
A --> E["Route: GET /api/health/database"]
A --> F["Route: GET /api/hello"]
A --> G["Auth Router: /api/auth"]
A --> H["Users Router: /api/users"]
A --> I["RFID Router: /api/rfid"]
A --> J["Helm Router: /api/helm"]
A --> K["Master Router: /api/warna, /api/varian"]
A --> L["Scan Log Router: /api/scan-log"]
A --> M["MQTT Bridge Service"]
A --> N["SSE Ping Service"]
M["backend/lib/mqttBridge.js"] --> O["MQTT Client Connection"]
M --> P["Device Telemetry Processing"]
P --> Q["Helm Service Integration"]
R["backend/lib/rfidStore.js"] --> S["In-Memory State Management"]
R --> T["RFID Deduplication Logic"]
R --> U["Activity Tracking"]
R --> V["Session Management"]
V --> W["applyScanSession Function"]
W --> X["Record Mode Selection"]
W --> Y["Scan Action Control"]
Z["backend/routes/rfid.js"] --> Z1["SSE Event Streaming"]
Z --> Z2["Control Commands"]
Z --> Z3["Enhanced Scan Endpoint"]
AA["backend/routes/helm.js"] --> AA1["Helm CRUD Operations"]
AA --> AA2["Summary Statistics Endpoint"]
AA --> AA3["Trend Analysis Endpoint"]
AA --> AA4["Resume Production Data"]
BB["backend/models/helm.js"] --> CC["Helm Model Definition"]
DD["backend/models/scanLog.js"] --> EE["Scan Log Model"]
FF["backend/database/migrations/create-helm-tables.js"] --> GG["Database Schema Migration"]
HH["backend/package.json"] --> II["Dependencies: express, mqtt, sequelize, mariadb, umzug, bcrypt, jsonwebtoken"]
JJ["frontend/src/components/OverviewTab.jsx"] --> KK["Dashboard Visualization"]
KK --> LL["KPI Metrics Display"]
KK --> MM["Trend Chart Integration"]
NN["frontend/src/lib/helm.js"] --> OO["API Client Functions"]
OO --> PP["fetchSummary()"]
OO --> QQ["fetchTrend()"]
```

**Diagram sources**
- [app.js:1-62](file://backend/app.js#L1-L62)
- [mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)
- [rfidStore.js:1-465](file://backend/lib/rfidStore.js#L1-L465)
- [helmService.js:1-117](file://backend/lib/helmService.js#L1-L117)
- [rfid.js:1-142](file://backend/routes/rfid.js#L1-L142)
- [helm.js:1-327](file://backend/routes/helm.js#L1-L327)
- [helm.js:1-56](file://backend/models/helm.js#L1-L56)
- [scanLog.js:1-52](file://backend/models/scanLog.js#L1-L52)
- [create-helm-tables.js:1-127](file://backend/database/migrations/20261205100000-create-helm-tables.js#L1-L127)
- [package.json:1-24](file://backend/package.json#L1-L24)
- [OverviewTab.jsx:1-263](file://frontend/src/components/OverviewTab.jsx#L1-L263)
- [helm.js:1-114](file://frontend/src/lib/helm.js#L1-L114)

**Section sources**
- [app.js:1-62](file://backend/app.js#L1-L62)
- [package.json:1-24](file://backend/package.json#L1-L24)

## Core Components
- **Server Initialization**: Creates an Express application instance and reads the port from environment variables with a fallback default.
- **MQTT Broker Integration**: Establishes bidirectional communication with ESP32 devices through MQTT protocol for real-time telemetry and command control.
- **Enhanced RFID State Management**: Maintains in-memory state for RFID tag tracking, deduplication, and activity logging with configurable timeouts, limits, and improved session management through applyScanSession function.
- **Helmet Registration Service**: Implements complete workflow management for helmet lifecycle (registration → finish good → exit) with status transitions and validation.
- **Authentication System**: Implements JWT-based authentication with bcrypt password hashing for secure user authentication.
- **User Management**: Provides comprehensive CRUD operations for user entities with proper validation and security measures.
- **Master Data Management**: Generic CRUD router for simple master tables (colors, variants) with validation and conflict handling.
- **Real-time Communication**: Server-Sent Events (SSE) for live dashboard updates without polling.
- **Database Integration**: Initializes Sequelize ORM with MariaDB dialect, connection pooling, and retry logic for database connectivity.
- **Enhanced Route Definitions**: Implements health check endpoints and modular routers for all business logic including analytics endpoints with timezone-aware date calculations and production data aggregation.
- **Centralized Error Handling**: Provides consistent error response formatting and specific error type handling.
- **Environment Variables**: Uses dotenv to load .env values at startup; PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_LOG, DB_TIMEZONE, JWT_SECRET, JWT_EXPIRES_IN, MQTT_URL, MQTT_TOPIC_BASE, RFID_OFFLINE_TIMEOUT_MS are supported.
- **Lifecycle Management**: Starts database connections, MQTT bridge, and SSE ping services before listening on the configured port.

Key implementation references:
- Server creation and port resolution: [app.js:13-14](file://backend/app.js#L13-L14)
- Database import and connection: [app.js:3](file://backend/app.js#L3), [app.js:43](file://backend/app.js#L43)
- MQTT bridge initialization: [app.js:4](file://backend/app.js#L4), [app.js:45](file://backend/app.js#L45)
- JSON middleware setup: [app.js:16](file://backend/app.js#L16)
- Health endpoint: [app.js:18-20](file://backend/app.js#L18-L20)
- Database health endpoint: [app.js:22-29](file://backend/app.js#L22-L29)
- Hello endpoint: [app.js:31-33](file://backend/app.js#L31-L33)
- Route mounting: [app.js:35-41](file://backend/app.js#L35-L41)
- Server listen and logging: [app.js:48-50](file://backend/app.js#L48-L50)
- Shutdown handling: [app.js:52-61](file://backend/app.js#L52-L61)
- dotenv import: [app.js:1](file://backend/app.js#L1)

**Section sources**
- [app.js:1-62](file://backend/app.js#L1-L62)

## Architecture Overview
The backend follows a comprehensive request-response pattern with integrated authentication, MQTT communication, and real-time updates:
- On startup, dotenv loads environment variables.
- Express is initialized and JSON parsing middleware is registered.
- Database connection is established with retry logic before starting the server.
- MQTT bridge connects to broker and subscribes to device topics.
- Routes are defined for health checks and mounted routers for all business logic including analytics endpoints with timezone-aware date calculations and production data aggregation.
- SSE ping service starts for real-time dashboard updates.
- The server listens on the configured port and responds to incoming requests.

```mermaid
sequenceDiagram
participant Client as "HTTP Client"
participant MQTT as "MQTT Broker"
participant Device as "ESP32 Device"
participant App as "Express App"
participant JSONMW as "express.json()"
participant Health as "GET /api/health"
participant DBHealth as "GET /api/health/database"
participant Hello as "GET /api/hello"
participant Auth as "POST /api/auth/login"
participant Users as "User Management"
participant RFID as "RFID Control"
participant Helm as "Helm Management"
participant Analytics as "Analytics Endpoints"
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
App->>RFID : Mount rfid router
App->>Helm : Mount helm router
App->>App : Start MQTT bridge
App->>App : Start SSE ping
App->>App : Listen on PORT
Note over Client,App : Request Flow
Client->>App : GET /api/health
App->>JSONMW : Parse JSON bodies (if any)
JSONMW-->>App : Continue
App->>Health : Handle request
Health-->>Client : { status : "ok" }
Note over Client,Analytics : Enhanced Analytics Requests
Client->>App : GET /api/helm/summary?sejak=ISO_DATE
App->>Analytics : Process summary query with timezone-aware dates
Analytics-->>Client : { total, per_status, daily_counts }
Client->>App : GET /api/helm/resume
App->>Analytics : Process production data aggregation
Analytics-->>Client : { total, items : [{warna, varian, counts}] }
Client->>App : GET /api/helm/trend?hari=7&offset=-420
App->>Analytics : Process trend query with timezone offset
Analytics-->>Client : { hari, items : [{tanggal, finishGood, keluar}] }
Note over Client,RFID : Enhanced RFID Scanning
Client->>App : POST /api/rfid/scan {mode, action}
App->>RFID : Apply scan session with record mode
RFID-->>Client : {recordMode, scanMode, commandSeq}
Note over MQTT,Device : MQTT Communication
Device->>MQTT : Publish telemetry/status
MQTT->>App : Forward to subscribed topics
App->>App : Process telemetry data
App->>DBConn : Update helmet records
Note over Client,App : Real-time Updates
Client->>App : GET /api/rfid/events
App->>App : Establish SSE connection
App->>App : Push snapshot updates
App-->>Client : Stream real-time data
```

**Diagram sources**
- [app.js:1-62](file://backend/app.js#L1-L62)
- [mqttBridge.js:18-85](file://backend/lib/mqttBridge.js#L18-L85)
- [rfidStore.js:275-305](file://backend/lib/rfidStore.js#L275-L305)
- [helmService.js:93-117](file://backend/lib/helmService.js#L93-L117)
- [rfid.js:54-70](file://backend/routes/rfid.js#L54-L70)
- [helm.js:77-222](file://backend/routes/helm.js#L77-L222)

## MQTT Broker Integration

### Bidirectional Device Communication
The MQTT bridge provides seamless communication between the backend and ESP32 devices:

- **Connection Management**: Establishes persistent MQTT client connection with automatic reconnection and keepalive settings.
- **Topic Subscription**: Subscribes to device telemetry and status topics with wildcard patterns for multiple devices.
- **Message Processing**: Handles incoming telemetry data including RFID scans, device status, and heartbeat signals.
- **Command Publishing**: Sends control commands to devices with idempotent sequence numbers and retained messages.
- **Error Handling**: Comprehensive error handling for connection issues, message parsing failures, and device disconnections.

Key implementation references:
- MQTT client initialization: [mqttBridge.js:23-28](file://backend/lib/mqttBridge.js#L23-L28)
- Topic subscription: [mqttBridge.js:35-43](file://backend/lib/mqttBridge.js#L35-L43)
- Message processing: [mqttBridge.js:46-69](file://backend/lib/mqttBridge.js#L46-L69)
- Command publishing: [mqttBridge.js:87-118](file://backend/lib/mqttBridge.js#L87-L118)
- Connection lifecycle: [mqttBridge.js:71-84](file://backend/lib/mqttBridge.js#L71-L84)

```mermaid
flowchart TD
Start(["MQTT Bridge Start"]) --> Connect["Connect to MQTT Broker"]
Connect --> Subscribe["Subscribe to Topics"]
Subscribe --> WaitMessage["Wait for Messages"]
WaitMessage --> MessageReceived{"Message Received?"}
MessageReceived --> |No| WaitMessage
MessageReceived --> |Yes| ParseTopic["Parse Topic & Device ID"]
ParseTopic --> CheckKind{"Message Kind"}
CheckKind --> |telemetry| ProcessTelemetry["Process RFID Telemetry"]
CheckKind --> |status| ProcessStatus["Update Device Status"]
ProcessTelemetry --> HandleEsp32["Handle ESP32 Payload"]
HandleEsp32 --> DedupeCheck{"Duplicate Check"}
DedupeCheck --> |Duplicate| LogDuplicate["Log Duplicate Read"]
DedupeCheck --> |New| UpdateTagIndex["Update Tag Index"]
UpdateTagIndex --> ProcessScan["Process Helmet Scan"]
ProcessStatus --> Broadcast["Broadcast State Change"]
ProcessScan --> Broadcast
LogDuplicate --> Broadcast
Broadcast --> WaitMessage
```

**Diagram sources**
- [mqttBridge.js:18-85](file://backend/lib/mqttBridge.js#L18-L85)
- [rfidStore.js:127-273](file://backend/lib/rfidStore.js#L127-L273)

**Section sources**
- [mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)

## RFID State Management

### Enhanced In-Memory State Engine
The RFID store maintains comprehensive state for RFID tag tracking and device communication with improved session management:

- **Tag Indexing**: Maps unique EPC codes to statistics including RSSI, PC values, and timestamps.
- **Deduplication Logic**: Prevents duplicate RFID reads within configurable time windows per EPC.
- **Activity Tracking**: Maintains recent activities with circular buffer for memory efficiency.
- **Device Status**: Tracks device online/offline status with timeout-based offline detection.
- **Command State**: Manages scan mode control (single/multi/idle) with sequence numbering.
- **Record Mode**: Supports different recording modes (registrasi, finish_good, muat) for helmet workflow.
- **Session Management**: New applyScanSession function handles combined record mode selection and scan initiation in single requests.
- **Statistics Collection**: Tracks total packets, reads, duplicates, and unique tag counts.

Key implementation references:
- State initialization: [rfidStore.js:19-48](file://backend/lib/rfidStore.js#L19-L48)
- Tag indexing: [rfidStore.js:25-29](file://backend/lib/rfidStore.js#L25-L29)
- Deduplication logic: [rfidStore.js:174-247](file://backend/lib/rfidStore.js#L174-L247)
- Activity tracking: [rfidStore.js:233-242](file://backend/lib/rfidStore.js#L233-L242)
- Command state: [rfidStore.js:32-36](file://backend/lib/rfidStore.js#L32-L36)
- Record mode: [rfidStore.js:42-47](file://backend/lib/rfidStore.js#L42-L47)
- Session management: [rfidStore.js:410-448](file://backend/lib/rfidStore.js#L410-L448)

```mermaid
flowchart TD
Start(["RFID Data Processing"]) --> ParsePayload["Parse ESP32 Payload"]
ParsePayload --> ExtractFields["Extract Device ID, RFID, Event"]
ExtractFields --> NormalizeData["Normalize & Validate Fields"]
NormalizeData --> UpdateLatest["Update Latest Data"]
UpdateLatest --> CheckRFID{"Has RFID Code?"}
CheckRFID --> |Yes| DedupeCheck["Check for Duplicate"]
CheckRFID --> |No| UpdateHeartbeat["Update Heartbeat"]
DedupeCheck --> IsDuplicate{"Within Time Window?"}
IsDuplicate --> |Yes| IncrementDuplicates["Increment Duplicate Count"]
IsDuplicate --> |No| UpdateTagStats["Update Tag Statistics"]
UpdateTagStats --> AddActivity["Add to Activity Log"]
AddActivity --> TrimActivities["Trim to Max Activities"]
UpdateHeartbeat --> BroadcastState["Broadcast State Change"]
IncrementDuplicates --> BroadcastState
TrimActivities --> BroadcastState
BroadcastState --> End(["State Updated"])
Start2(["Enhanced Scan Session"]) --> ValidateMode["Validate Record Mode"]
ValidateMode --> ValidateAction["Validate Scan Action"]
ValidateAction --> SetRecordMode["Set Record Mode if Changed"]
SetRecordMode --> ClearSession["Clear Session Data"]
ClearSession --> ResetDedupe["Reset Dedupe Window"]
ResetDedupe --> SetScanCommand["Set Scan Command"]
SetScanCommand --> BroadcastState
```

**Diagram sources**
- [rfidStore.js:127-273](file://backend/lib/rfidStore.js#L127-L273)
- [rfidStore.js:410-448](file://backend/lib/rfidStore.js#L410-L448)

**Section sources**
- [rfidStore.js:1-465](file://backend/lib/rfidStore.js#L1-L465)

## Helmet Registration Service

### Workflow Management
The helmet service implements complete workflow management for helmet lifecycle tracking:

- **Status Transitions**: Enforces strict state machine for helmet progression (terdaftar → finish_good → keluar).
- **Workflow Validation**: Validates each transition based on current status and workflow rules.
- **Concurrency Control**: Uses atomic updates to prevent race conditions during concurrent scans.
- **Registration Process**: Handles new helmet registration with color and variant assignment.
- **Finish Good Processing**: Marks helmets as finished when they pass quality inspection.
- **Exit Processing**: Records when helmets leave the facility with timestamp tracking.
- **Scan Logging**: Records all scan attempts with results and explanations for audit trail.

Key implementation references:
- Status constants: [helmService.js:4](file://backend/lib/helmService.js#L4)
- Include configuration: [helmService.js:4-7](file://backend/lib/helmService.js#L4-L7)
- Status transitions: [helmService.js:35-42](file://backend/lib/helmService.js#L35-L42)
- Decision logic: [helmService.js:44-91](file://backend/lib/helmService.js#L44-L91)
- Scan processing: [helmService.js:93-117](file://backend/lib/helmService.js#L93-L117)

```mermaid
stateDiagram-v2
[*] --> terdaftar : New Registration
terdaftar --> finish_good : Finish Good Scan
finish_good --> keluar : Exit Scan
keluar --> [*] : Completed
note right of terdaftar
Initial state after registration
Can be deleted if still registered
end note
note right of finish_good
Quality inspection passed
Cannot go back to registered
end note
note right of keluar
Final state - helmet left facility
Cannot be modified further
end note
```

**Diagram sources**
- [helmService.js:35-91](file://backend/lib/helmService.js#L35-L91)

**Section sources**
- [helmService.js:1-117](file://backend/lib/helmService.js#L1-L117)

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
- User listing endpoint: [users.js:65-72](file://backend/routes/users.js#L65-72)
- User creation with validation: [users.js:94-111](file://backend/routes/users.js#L94-111)
- User update with partial updates: [users.js:113-146](file://backend/routes/users.js#L113-146)
- User deletion: [users.js:148-167](file://backend/routes/users.js#L148-167)
- Field validation helper: [users.js:23-63](file://backend/routes/users.js#L23-63)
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
- [users.js:65-167](file://backend/routes/users.js#L65-167)

**Section sources**
- [users.js:1-170](file://backend/routes/users.js#L1-L170)

## Master Data Management

### Generic CRUD Router
The master data system provides reusable CRUD operations for simple master tables:

- **Generic Implementation**: Reusable router factory for tables with id and unique name fields.
- **Validation**: Built-in validation for name fields with configurable maximum length.
- **Conflict Handling**: Automatic detection and handling of duplicate entries.
- **Foreign Key Protection**: Prevents deletion of master records that are still referenced.
- **Ordering**: Consistent alphabetical ordering for list operations.

Key implementation references:
- Router factory: [master.js:26-112](file://backend/routes/master.js#L26-112)
- Name validation: [master.js:11-23](file://backend/routes/master.js#L11-23)
- Conflict handling: [master.js:54-55](file://backend/routes/master.js#L54-55), [master.js:80-82](file://backend/routes/master.js#L80-82)
- Foreign key protection: [master.js:103-108](file://backend/routes/master.js#L103-108)

**Section sources**
- [master.js:1-113](file://backend/routes/master.js#L1-L113)

## Real-time Communication

### Server-Sent Events (SSE)
The backend implements SSE for real-time dashboard updates without polling:

- **Event Streaming**: Pushes state changes to connected clients automatically.
- **Client Management**: Tracks active SSE connections and handles disconnections gracefully.
- **Ping Mechanism**: Regular ping messages to maintain connection health.
- **Initial Snapshot**: Sends complete state snapshot on connection establishment.
- **Error Handling**: Removes failed connections and logs errors without affecting other clients.

Key implementation references:
- SSE client management: [rfid.js:18-37](file://backend/routes/rfid.js#L18-37)
- Event streaming endpoint: [rfid.js:54-70](file://backend/routes/rfid.js#L54-L70)
- Ping service: [rfid.js:39-47](file://backend/routes/rfid.js#L39-L47)

```mermaid
sequenceDiagram
participant Browser as "Dashboard Browser"
participant SSE as "SSE Endpoint"
participant Store as "RFID Store"
participant MQTT as "MQTT Bridge"
Note over Browser,SSE : Connection Establishment
Browser->>SSE : GET /api/rfid/events
SSE->>SSE : Initialize SSE headers
SSE->>Store : Subscribe to state changes
Store-->>SSE : Initial snapshot
SSE-->>Browser : data : {snapshot}
Note over Store,MQTT : State Updates
MQTT->>Store : Process telemetry/status
Store->>SSE : Broadcast state change
SSE->>Browser : data : {updated_snapshot}
Note over Browser,SSE : Connection Maintenance
SSE->>Browser : : ping\n\n (every 20s)
Browser->>SSE : Connection close
SSE->>Store : Unsubscribe listener
```

**Diagram sources**
- [rfid.js:18-70](file://backend/routes/rfid.js#L18-L70)
- [rfidStore.js:51-74](file://backend/lib/rfidStore.js#L51-L74)

**Section sources**
- [rfid.js:1-142](file://backend/routes/rfid.js#L1-L142)

## Analytics and Dashboard Endpoints

### Enhanced Summary Statistics Endpoint
The `/api/helm/summary` endpoint provides comprehensive dashboard statistics and KPI metrics for the OverviewTab component with timezone-aware date calculations:

- **Status Aggregation**: Returns counts grouped by helmet status (terdaftar, finish_good, keluar) using efficient GROUP BY operations.
- **Daily Metrics**: Calculates finish good and exit counts for the current day with timezone-aware date handling using `startOfToday()` helper function.
- **Total Calculation**: Computes total helmet count across all statuses with optimized aggregation.
- **Timezone Support**: Handles local timezone offset for accurate daily calculations with ISO date string parameters.
- **Query Parameters**: Supports optional `sejak` parameter for custom date range filtering with ISO date format.
- **Optimized Queries**: Uses parallel Promise.all() calls for concurrent status counting and daily metrics calculation.

Key implementation references:
- Summary endpoint: [helm.js:77-105](file://backend/routes/helm.js#L77-L105)
- Date calculation helper: [helm.js:19-31](file://backend/routes/helm.js#L19-L31)
- Status grouping logic: [helm.js:87-91](file://backend/routes/helm.js#L87-L91)

### New Resume Production Data Endpoint
The `/api/helm/resume` endpoint provides comprehensive production data aggregation by color and variant combinations:

- **Product-Level Aggregation**: Groups helmet data by warna (color) and varian (variant) combinations.
- **Complete Product Coverage**: Includes all master data combinations even those without production data.
- **Status Breakdown**: Provides detailed counts for each status (terdaftar, finish_good, keluar) per product combination.
- **Sorted Results**: Returns products sorted by total count descending, then alphabetically by color and variant names.
- **Efficient Querying**: Uses parallel Promise.all() calls for colors, variants, and grouped counts.
- **Comprehensive Response**: Returns both individual item details and aggregate totals.

Key implementation references:
- Resume endpoint: [helm.js:107-168](file://backend/routes/helm.js#L107-L168)
- Product mapping logic: [helm.js:117-152](file://backend/routes/helm.js#L117-L152)
- Sorting and aggregation: [helm.js:154-164](file://backend/routes/helm.js#L154-L164)

### Advanced Trend Analysis Endpoint
The `/api/helm/trend` endpoint provides daily trend analysis for dashboard visualization with timezone offset support:

- **Configurable Date Range**: Supports 1-90 days with flexible offset (-840 to 840 minutes) for timezone adjustment.
- **Time-Series Data**: Returns daily counts for finish good and exit events using optimized SQL aggregation.
- **Date Normalization**: Handles timezone offsets and local midnight calculations with `countPerDay()` helper function.
- **Optimized Queries**: Uses Sequelize `fn('DATE', literal(...))` for efficient date-based counting with timezone adjustments.
- **Parameter Validation**: Validates input parameters with appropriate error responses and bounds checking.
- **Timeline Building**: Constructs complete timeline array with zero-filled dates for missing data points.

Key implementation references:
- Trend endpoint: [helm.js:199-236](file://backend/routes/helm.js#L199-L236)
- Date calculation helpers: [helm.js:182-197](file://backend/routes/helm.js#L182-L197)
- SQL aggregation: [helm.js:183-193](file://backend/routes/helm.js#L183-L193)

### Enhanced RFID Scanning Endpoint
The `/api/rfid/scan` endpoint provides enhanced scanning workflow with combined record mode selection and scan initiation:

- **Combined Operations**: Accepts both record mode and scan action in single request for atomic operations.
- **Record Mode Validation**: Validates against supported modes (registrasi, finish_good, muat).
- **Scan Action Control**: Supports single, multi, and idle scan actions with proper state management.
- **Session Management**: Clears previous session data and resets deduplication windows for new sessions.
- **Immediate Feedback**: Returns current state including record mode, scan mode, pending status, and command sequence.
- **Error Handling**: Provides specific error messages for invalid modes or actions.

Key implementation references:
- Scan endpoint: [rfid.js:98-120](file://backend/routes/rfid.js#L98-L120)
- Session application: [rfidStore.js:410-448](file://backend/lib/rfidStore.js#L410-L448)
- Response structure: [rfid.js:111-119](file://backend/routes/rfid.js#L111-L119)

### Frontend Integration
The backend analytics endpoints integrate seamlessly with the frontend OverviewTab component:

- **KPI Metrics Display**: Shows finish good today, exit today, stock levels, and total counts with animated number components.
- **Trend Chart Integration**: Renders interactive charts with configurable date ranges (7 or 30 days).
- **Real-time Updates**: Refreshes data on scan events and user interactions.
- **API Client Functions**: Provides `fetchSummary()` and `fetchTrend()` functions with timezone offset handling.

Key implementation references:
- OverviewTab component: [OverviewTab.jsx:70-105](file://frontend/src/components/OverviewTab.jsx#L70-L105)
- API client functions: [helm.js:72-80](file://frontend/src/lib/helm.js#L72-L80)
- KPI configuration: [OverviewTab.jsx:32-38](file://frontend/src/components/OverviewTab.jsx#L32-L38)

```mermaid
flowchart TD
Start(["Enhanced Analytics Request"]) --> RouteType{"Endpoint Type"}
RouteType --> |GET /summary| Summary["Process Summary Query"]
RouteType --> |GET /resume| Resume["Process Production Data Aggregation"]
RouteType --> |GET /trend| Trend["Process Trend Query"]
Summary --> GetSince["Calculate since date with startOfToday()"]
GetSince --> AggregateStatus["Group by status with COUNT()"]
AggregateStatus --> CalculateDaily["Count daily metrics with WHERE clause"]
CalculateDaily --> BuildResponse["Build summary response with total and perStatus"]
BuildResponse --> ReturnSummary["Return {total, perStatus, finishGoodHariIni, keluarHariIni}"]
Resume --> GetColors["Fetch all colors and variants"]
GetColors --> GroupByProduct["Group helmets by warna+varian"]
GroupByProduct --> BuildItems["Build items with status breakdown"]
BuildItems --> SortProducts["Sort by total desc, then alpha"]
SortProducts --> ReturnResume["Return {total, items: [{warna, varian, counts}]}"]
Trend --> ValidateParams["Validate hari (1-90) & offset (-840-840)"]
ValidateParams --> CalculateRange["Calculate date range with timezone offset"]
CalculateRange --> QueryAggregates["Query daily aggregates with fn('DATE', ...)"]
QueryAggregates --> BuildTimeline["Build timeline array with zero-filled dates"]
BuildTimeline --> ReturnTrend["Return {hari, items: [{tanggal, finishGood, keluar}]}"]
```

**Diagram sources**
- [helm.js:77-236](file://backend/routes/helm.js#L77-L236)
- [rfid.js:98-120](file://backend/routes/rfid.js#L98-L120)
- [rfidStore.js:410-448](file://backend/lib/rfidStore.js#L410-L448)
- [OverviewTab.jsx:70-105](file://frontend/src/components/OverviewTab.jsx#L70-L105)
- [helm.js:72-80](file://frontend/src/lib/helm.js#L72-L80)

**Updated** Enhanced analytics endpoints with timezone-aware date calculations, optimized SQL queries, comprehensive frontend integration for real-time dashboard visualization, new production data aggregation endpoint, and improved RFID scanning workflow with session management.

**Section sources**
- [helm.js:77-236](file://backend/routes/helm.js#L77-L236)
- [rfid.js:98-120](file://backend/routes/rfid.js#L98-L120)
- [rfidStore.js:410-448](file://backend/lib/rfidStore.js#L410-L448)
- [OverviewTab.jsx:70-105](file://frontend/src/components/OverviewTab.jsx#L70-L105)
- [helm.js:72-80](file://frontend/src/lib/helm.js#L72-L80)

## Database Layer Architecture

### Sequelize ORM Configuration
The database layer uses Sequelize ORM with MariaDB dialect and comprehensive configuration options:

- **Connection Configuration**: Supports host, port, database name, username, and password through environment variables.
- **Connection Pooling**: Configured with max 10 connections, min 0, acquire timeout of 30 seconds, and idle timeout of 10 seconds.
- **Query Logging**: Optional query logging controlled by DB_LOG environment variable.
- **Timezone Support**: Configurable timezone setting for database operations.
- **Model Definitions**: Underscored column names, UTF-8 charset, and Unicode collation support.

Key configuration references:
- Sequelize instance creation: [database.js:4-26](file://backend/config/database.js#L4-26)
- Connection pool settings: [database.js:19-24](file://backend/config/database.js#L19-L24)
- Model definition defaults: [database.js:14-18](file://backend/config/database.js#L14-18)

**Section sources**
- [database.js:4-26](file://backend/config/database.js#L4-L26)

### Database Connection Management
The application implements robust database connection management with retry logic:

- **Retry Mechanism**: Attempts database connection up to 15 times with 2-second delays between attempts.
- **Connection Testing**: Uses Sequelize's authenticate method to verify database connectivity.
- **Graceful Degradation**: Logs warnings when database is unavailable during startup.
- **Connection Cleanup**: Provides closeDatabase function for proper resource cleanup.

Connection management references:
- Retry logic implementation: [database.js:28-45](file://backend/config/database.js#L28-45)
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
- [database.js:28-45](file://backend/config/database.js#L28-45)

**Section sources**
- [database.js:28-45](file://backend/config/database.js#L28-L45)

### Helm Tracking Database Schema
The database schema supports complete helmet tracking workflow:

- **Helm Table**: Stores helmet records with EPC codes, color/variant associations, status tracking, and timestamps.
- **Scan Log Table**: Records all RFID scan attempts with results, explanations, and device information.
- **Master Tables**: Warna (color) and Varian (variant) tables with unique constraints.
- **Relationships**: Proper foreign key relationships with cascade and restrict policies.
- **Indexes**: Optimized indexes for frequently queried columns like status and created_at.

Key schema references:
- Helm model definition: [helm.js:8-53](file://backend/models/helm.js#L8-53)
- Scan log model definition: [scanLog.js:9-49](file://backend/models/scanLog.js#L9-49)
- Migration schema: [create-helm-tables.js:33-119](file://backend/database/migrations/20261205100000-create-helm-tables.js#L33-119)

**Section sources**
- [helm.js:1-56](file://backend/models/helm.js#L1-L56)
- [scanLog.js:1-52](file://backend/models/scanLog.js#L1-L52)
- [create-helm-tables.js:1-127](file://backend/database/migrations/20261205100000-create-helm-tables.js#L1-L127)

## Migration System

### Umzug Migration Framework
The application integrates Umzug for database schema version control:

- **Migration Management**: Automatic discovery and execution of migration files.
- **Command Interface**: Provides CLI commands for migration operations (up, down, status).
- **Storage Integration**: Uses Sequelize storage for tracking migration history.
- **Error Handling**: Comprehensive error handling with proper exit codes and logging.

Migration script references:
- Umzug configuration: [migrate.js:6-11](file://backend/scripts/migrate.js#L6-11)
- Command interface: [migrate.js:13-26](file://backend/scripts/migrate.js#L13-26)
- Main execution flow: [migrate.js:28-46](file://backend/scripts/migrate.js#L28-46)

Available npm scripts:
- `npm run db:migrate` - Apply pending migrations
- `npm run db:rollback` - Rollback last migration
- `npm run db:status` - Show migration status

**Section sources**
- [migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)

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
- Error helper functions: [errors.js:1-16](file://backend/lib/errors.js#L1-16)
- Unique constraint handling: [errors.js:6-8](file://backend/lib/errors.js#L6-8)
- Validation error handling: [errors.js:10-12](file://backend/lib/errors.js#L10-12)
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
- [errors.js:1-16](file://backend/lib/errors.js#L1-16)

**Section sources**
- [errors.js:1-16](file://backend/lib/errors.js#L1-L16)

## Dependency Analysis
The backend depends on Express, dotenv, Sequelize ORM, MariaDB driver, Umzug for migrations, bcrypt for password hashing, JWT for authentication, and MQTT client for device communication. Scripts provide development, production, and database management entry points.

```mermaid
graph LR
P["package.json"] --> D1["express"]
P --> D2["dotenv"]
P --> D3["sequelize"]
P --> D4["mariadb"]
P --> D5["umzug"]
P --> D6["bcrypt"]
P --> D7["jsonwebtoken"]
P --> D8["mqtt"]
A["app.js"] --> D1
A --> D2
A --> D3
A --> D8
M["scripts/migrate.js"] --> D5
M --> D3
C["config/database.js"] --> D3
C --> D4
AR["lib/auth.js"] --> D6
AR --> D7
MB["lib/mqttBridge.js"] --> D8
RS["lib/rfidStore.js"] --> D3
HS["lib/helmService.js"] --> D3
HR["routes/helm.js"] --> D3
FR["frontend/src/lib/helm.js"] --> D9["axios/fetch"]
FT["frontend/src/components/OverviewTab.jsx"] --> FR
```

**Diagram sources**
- [package.json:13-22](file://backend/package.json#L13-22)
- [app.js:1-11](file://backend/app.js#L1-11)
- [database.js:1-2](file://backend/config/database.js#L1-2)
- [migrate.js:1-2](file://backend/scripts/migrate.js#L1-2)
- [auth.js:1-3](file://backend/lib/auth.js#L1-3)
- [mqttBridge.js:1-9](file://backend/lib/mqttBridge.js#L1-9)
- [rfidStore.js:1-4](file://backend/lib/rfidStore.js#L1-4)
- [helmService.js:1-2](file://backend/lib/helmService.js#L1-2)
- [helm.js:1-7](file://backend/routes/helm.js#L1-7)
- [helm.js:1-114](file://frontend/src/lib/helm.js#L1-L114)
- [OverviewTab.jsx:1-29](file://frontend/src/components/OverviewTab.jsx#L1-L29)

**Section sources**
- [package.json:1-24](file://backend/package.json#L1-L24)
- [app.js:1-11](file://backend/app.js#L1-L11)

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
- **MQTT Performance**:
  - MQTT client uses connection pooling with automatic reconnection.
  - Message processing is asynchronous to avoid blocking main thread.
  - Consider scaling MQTT brokers horizontally for high device counts.
- **RFID State Management**:
  - In-memory state provides fast access but loses data on restart.
  - Tag index uses Map for O(1) lookups and efficient iteration.
  - Circular buffers limit memory usage for activities and duplicate logs.
  - Configure deduplication window and max tracked tags based on expected volume.
  - **Enhanced Session Management**: applyScanSession function provides efficient session state management with automatic deduplication window reset.
- **SSE Performance**:
  - Event streaming avoids polling overhead for real-time updates.
  - Client connection cleanup prevents memory leaks.
  - Batch state updates to reduce network traffic.
- **Analytics Performance**:
  - Summary queries use efficient GROUP BY operations with indexed columns and parallel Promise.all() calls.
  - Trend queries leverage SQL aggregation functions with timezone-aware DATE_ADD operations for optimal performance.
  - Date-based filtering uses optimized WHERE clauses with proper indexing and timezone offset calculations.
  - **Production Data Aggregation**: Resume endpoint uses efficient parallel queries for colors, variants, and grouped counts with Map-based product mapping.
  - Consider implementing query result caching for frequently accessed dashboard data.
  - Frontend integration uses efficient API calls with proper error handling and loading states.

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

### MQTT Security
- **Broker Authentication**: MQTT broker should require authentication for device connections.
- **Topic Access Control**: Implement ACLs to restrict which devices can publish/subscribe to specific topics.
- **Network Security**: Use TLS encryption for MQTT connections in production environments.
- **Device Identity**: Validate device IDs and implement device registration/authentication.

**Section sources**
- [auth.js:10-14](file://backend/routes/auth.js#L10-L14)
- [users.js:104](file://backend/routes/users.js#L104)
- [users.js:138](file://backend/routes/users.js#L138)

## Troubleshooting Guide
- Port conflicts:
  - Ensure no other process binds to the same PORT; verify the value loaded from environment variables.
- Missing environment variables:
  - Confirm .env exists and contains PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, JWT_SECRET, MQTT_URL, MQTT_TOPIC_BASE, RFID_OFFLINE_TIMEOUT_MS; dotenv is imported at the top of app.js.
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
- MQTT connection issues:
  - Verify MQTT_URL environment variable points to correct broker address.
  - Check MQTT broker availability and network connectivity.
  - Review MQTT topic base configuration (MQTT_TOPIC_BASE).
  - Monitor MQTT client connection status and reconnection logs.
- RFID state issues:
  - Check RFID_OFFLINE_TIMEOUT_MS configuration for appropriate offline detection.
  - Verify deduplication window settings (SERVER_DEDUPE_MS) to prevent false positives.
  - Monitor tag index size and activity log limits for memory usage.
  - Check device status and last seen timestamps for connectivity issues.
  - **Enhanced Session Issues**: Verify record mode validation and scan action parameters for POST /api/rfid/scan endpoint.
- Helmet workflow issues:
  - Verify record mode is set correctly before scanning.
  - Check helmet status transitions for valid workflow progression.
  - Review scan logs for detailed error messages and rejection reasons.
  - Ensure color and variant master data exists before registration.
- SSE connection issues:
  - Verify browser supports EventSource API.
  - Check network connectivity and firewall rules for long-lived connections.
  - Monitor SSE client connection count and cleanup on disconnect.
  - Review ping interval settings (SSE_PING_MS) for connection health.
- Analytics endpoint issues:
  - Verify timezone offset calculations for trend data accuracy using `readIntParam()` validation.
  - Check date range parameters (hari: 1-90, offset: -840 to 840 minutes) and ISO date format for summary endpoint.
  - **Resume Endpoint Issues**: Verify color and variant master data exists and check grouped query performance for large datasets.
  - Ensure proper database indexing for date-based queries with timezone-aware DATE_ADD operations.
  - Monitor query performance for large date ranges and optimize SQL aggregation functions.
  - Verify frontend API client functions (`fetchSummary()`, `fetchTrend()`) handle timezone offsets correctly.
  - Check OverviewTab component integration for proper KPI display and trend chart rendering.
- **Enhanced RFID Scanning Issues**:
  - Verify record mode values (registrasi, finish_good, muat) and scan actions (single, multi, idle) in POST /api/rfid/scan requests.
  - Check applyScanSession function behavior for proper state management and deduplication window reset.
  - Monitor sessionScans array for proper cleanup and MAX_SESSION_SCANS limit enforcement.
  - Verify command sequence numbering and broadcast functionality for real-time state updates.

**Section sources**
- [app.js:1-8](file://backend/app.js#L1-L8)
- [app.js:12-30](file://backend/app.js#L12-L30)
- [database.js:4-26](file://backend/config/database.js#L4-L26)
- [auth.js:10-14](file://backend/routes/auth.js#L10-L14)
- [users.js:23-63](file://backend/routes/users.js#L23-63)
- [mqttBridge.js:11-12](file://backend/lib/mqttBridge.js#L11-L12)
- [rfidStore.js:4-7](file://backend/lib/rfidStore.js#L4-L7)
- [rfid.js:19](file://backend/routes/rfid.js#L19)
- [helm.js:109-142](file://backend/routes/helm.js#L109-L142)
- [helm.js:199-236](file://backend/routes/helm.js#L199-L236)
- [helm.js:72-80](file://frontend/src/lib/helm.js#L72-L80)
- [OverviewTab.jsx:70-105](file://frontend/src/components/OverviewTab.jsx#L70-L105)

## Conclusion
The backend is a comprehensive Express application with full authentication, MQTT broker integration, enhanced RFID state management with session-based operations, and helmet tracking capabilities using Sequelize ORM. It demonstrates server initialization, JSON middleware, enhanced route definitions with database health checks, environment configuration, schema migration capabilities, JWT-based authentication with bcrypt password hashing, centralized error handling, real-time communication through SSE, and bidirectional MQTT communication. The application now includes advanced analytics endpoints with timezone-aware date calculations, optimized SQL queries for efficient data aggregation, comprehensive production data aggregation through the resume endpoint, enhanced RFID scanning workflow with combined mode and action control, and complete frontend integration for real-time dashboard visualization with the OverviewTab component. To evolve toward production readiness, consider implementing rate limiting, advanced monitoring, additional security layers, MQTT broker clustering, horizontal scaling for high device throughput scenarios, query result caching for analytics endpoints, enhanced timezone handling for global deployments, and expanded session management capabilities for complex RFID workflows.