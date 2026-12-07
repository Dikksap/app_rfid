# Design System Documentation

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [DESIGN.md](file://DESIGN.md)
- [docker-compose.yml](file://docker-compose.yml)
- [backend/app.js](file://backend/app.js)
- [backend/config/database.js](file://backend/config/database.js)
- [backend/lib/auth.js](file://backend/lib/auth.js)
- [backend/lib/mqttBridge.js](file://backend/lib/mqttBridge.js)
- [backend/routes/auth.js](file://backend/routes/auth.js)
- [backend/routes/helm.js](file://backend/routes/helm.js)
- [backend/routes/rfid.js](file://backend/routes/rfid.js)
- [frontend/src/App.jsx](file://frontend/src/App.jsx)
- [frontend/src/lib/api.js](file://frontend/src/lib/api.js)
- [frontend/src/lib/session.js](file://frontend/src/lib/session.js)
- [frontend/src/components/ui/ToastProvider.jsx](file://frontend/src/components/ui/ToastProvider.jsx)
- [frontend/src/pages/DashboardPage.jsx](file://frontend/src/pages/DashboardPage.jsx)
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
This document describes the design system and operational architecture for HelmTrack RFID, a production dashboard that records helmet lifecycle events using UHF RFID readers. It covers the visual design tokens (colors, typography, spacing, elevation, shapes, motion), the application shell layout, and the runtime architecture connecting React frontend, Express backend, MQTT broker, and MariaDB. The goal is to provide both designers and engineers with a single source of truth for consistent UI behavior and reliable real-time operations on the factory floor.

## Project Structure
The repository follows a clear separation between frontend and backend services orchestrated by Docker Compose:
- Frontend: React + Vite development server serving the dashboard UI.
- Backend: Express API with JWT authentication, Sequelize ORM for MariaDB, and an MQTT bridge for real-time telemetry and command publishing.
- Infrastructure: MariaDB and Mosquitto MQTT broker containers managed via docker-compose.

```mermaid
graph TB
subgraph "Frontend"
FE_App["App.jsx"]
FE_Dash["DashboardPage.jsx"]
FE_API["lib/api.js"]
FE_Session["lib/session.js"]
FE_Toast["components/ui/ToastProvider.jsx"]
end
subgraph "Backend"
BE_App["app.js"]
BE_Auth["routes/auth.js"]
BE_Helm["routes/helm.js"]
BE_Rfid["routes/rfid.js"]
BE_DB["config/database.js"]
BE_MQTT["lib/mqttBridge.js"]
end
subgraph "Infrastructure"
DB["MariaDB"]
MQTT["Mosquitto Broker"]
end
FE_App --> FE_Dash
FE_Dash --> FE_API
FE_API --> BE_App
BE_App --> BE_Auth
BE_App --> BE_Helm
BE_App --> BE_Rfid
BE_App --> BE_DB
BE_Rfid --> BE_MQTT
BE_MQTT --> MQTT
BE_DB --> DB
```

**Diagram sources**
- [frontend/src/App.jsx:1-22](file://frontend/src/App.jsx#L1-L22)
- [frontend/src/pages/DashboardPage.jsx:1-394](file://frontend/src/pages/DashboardPage.jsx#L1-L394)
- [frontend/src/lib/api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [frontend/src/lib/session.js:1-20](file://frontend/src/lib/session.js#L1-L20)
- [frontend/src/components/ui/ToastProvider.jsx:1-79](file://frontend/src/components/ui/ToastProvider.jsx#L1-L79)
- [backend/app.js:1-62](file://backend/app.js#L1-L62)
- [backend/routes/auth.js:1-49](file://backend/routes/auth.js#L1-L49)
- [backend/routes/helm.js:1-254](file://backend/routes/helm.js#L1-L254)
- [backend/routes/rfid.js:1-117](file://backend/routes/rfid.js#L1-L117)
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)
- [backend/lib/mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)

**Section sources**
- [README.md:1-170](file://README.md#L1-L170)
- [docker-compose.yml:1-83](file://docker-compose.yml#L1-L83)

## Core Components
- Visual Design Tokens
  - Colors: Terracotta primary, Industrial Teal secondary, warm off-white background, high-contrast surfaces for readability under factory lighting.
  - Typography: Outfit for display/headlines, Geist for body/labels, Geist Mono for EPC codes and timestamps with tabular numbers.
  - Layout & Spacing: Fixed left sidebar (240px desktop), 64px topbar, 12-column content grid, 4/8px spacing scale, comfortable card gaps.
  - Elevation & Depth: Tonal layers with low-contrast outlines; cards sit on white surface above warm background with subtle borders.
  - Shapes: Rounded corners at 6–8px for controls/cards, pill badges for status indicators.
  - Motion: Fast state changes (100ms), panel transitions (200ms), deceleration curves, no distracting loops.
  - Voice & Content: Concise Indonesian operational language, sentence case labels, consistent terminology (EPC tag, UHF gateway, production line, batch, QC pass).

- Application Shell
  - Left navigation drawer with tabs: Summary, Scanning, Helmet Data, Master Data.
  - Top utility bar showing last update time, MQTT broker status, and UHF gateway online/offline.
  - Toast notifications for success/error/info feedback.

- Authentication & Session
  - JWT-based login endpoint returning token and user payload.
  - Frontend stores session in localStorage and attaches Bearer token to all requests.
  - Unauthorized responses redirect to login.

- Real-Time Monitoring
  - Server-Sent Events stream snapshot updates from backend to frontend.
  - MQTT bridge subscribes to device telemetry/status and publishes commands to devices.

**Section sources**
- [DESIGN.md:1-242](file://DESIGN.md#L1-L242)
- [frontend/src/pages/DashboardPage.jsx:1-394](file://frontend/src/pages/DashboardPage.jsx#L1-L394)
- [frontend/src/components/ui/ToastProvider.jsx:1-79](file://frontend/src/components/ui/ToastProvider.jsx#L1-L79)
- [backend/routes/auth.js:1-49](file://backend/routes/auth.js#L1-L49)
- [frontend/src/lib/api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [frontend/src/lib/session.js:1-20](file://frontend/src/lib/session.js#L1-L20)
- [backend/routes/rfid.js:1-117](file://backend/routes/rfid.js#L1-L117)
- [backend/lib/mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)

## Architecture Overview
The system integrates four main services:
- Frontend React app provides the operator dashboard with tabs for summary, scanning control, helmet data, and master data management.
- Backend Express API exposes REST endpoints for authentication, helmet CRUD, master data, scan logs, and RFID control.
- MQTT bridge connects to Mosquitto broker to receive telemetry and status from UHF readers and publish commands.
- MariaDB persists helmet records, users, and scan logs through Sequelize ORM.

```mermaid
sequenceDiagram
participant User as "Operator"
participant FE as "DashboardPage.jsx"
participant API as "api.js"
participant BE as "app.js"
participant AUTH as "routes/auth.js"
participant Rfid as "routes/rfid.js"
participant MQTT as "lib/mqttBridge.js"
participant DB as "config/database.js"
User->>FE : Open dashboard
FE->>API : GET /api/rfid/data
API->>BE : Forward request
BE->>Rfid : Handle /rfid/data
Rfid-->>API : Snapshot JSON
API-->>FE : Snapshot JSON
User->>FE : Select scan mode
FE->>API : POST /api/rfid/control
API->>BE : Forward request
BE->>Rfid : applyControl()
Rfid->>MQTT : publishCommand()
MQTT->>MQTT : Publish retained command
Rfid-->>API : Result + snapshot
API-->>FE : Success + updated snapshot
Note over FE,MQTT : SSE stream pushes snapshots to FE
```

**Diagram sources**
- [frontend/src/pages/DashboardPage.jsx:1-394](file://frontend/src/pages/DashboardPage.jsx#L1-L394)
- [frontend/src/lib/api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [backend/app.js:1-62](file://backend/app.js#L1-L62)
- [backend/routes/auth.js:1-49](file://backend/routes/auth.js#L1-L49)
- [backend/routes/rfid.js:1-117](file://backend/routes/rfid.js#L1-L117)
- [backend/lib/mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)

## Detailed Component Analysis

### Authentication Flow
- Login endpoint validates credentials, hashes password comparison, and signs JWT with configured secret and expiry.
- Frontend stores session in localStorage and includes Authorization header on subsequent requests.
- Backend middleware verifies token from header or query parameter (for SSE), attaching user context to request.

```mermaid
sequenceDiagram
participant Operator as "Operator"
participant FE as "LoginPage"
participant API as "api.js"
participant BE as "routes/auth.js"
participant DB as "models/index.js"
Operator->>FE : Enter email/password
FE->>API : POST /api/auth/login
API->>BE : Forward request
BE->>DB : Find user by email
DB-->>BE : User record
BE->>BE : Compare password hash
BE-->>API : { token, user }
API-->>FE : Store session
```

**Diagram sources**
- [backend/routes/auth.js:1-49](file://backend/routes/auth.js#L1-L49)
- [frontend/src/lib/api.js:1-37](file://frontend/src/lib/api.js#L1-L37)

**Section sources**
- [backend/routes/auth.js:1-49](file://backend/routes/auth.js#L1-L49)
- [backend/lib/auth.js:1-31](file://backend/lib/auth.js#L1-L31)
- [frontend/src/lib/api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [frontend/src/lib/session.js:1-20](file://frontend/src/lib/session.js#L1-L20)

### Helmet Registration and Status Transitions
- Helmet registration requires EPC plus valid color and variant IDs; conflicts are handled gracefully.
- Status transitions (registered → finish good → out) are enforced by backend logic and recorded in scan logs.
- Trend and summary endpoints aggregate counts per day and today’s totals.

```mermaid
flowchart TD
Start(["POST /helm"]) --> ValidateEpc["Validate EPC length/format"]
ValidateEpc --> CheckMaster["Load warna_id and varian_id"]
CheckMaster --> MasterValid{"Master IDs valid?"}
MasterValid --> |No| ReturnError["Return 400 error"]
MasterValid --> |Yes| CreateHelm["Create helmet record"]
CreateHelm --> ClearPending["Clear pending EPC"]
ClearPending --> Respond["Return created helmet"]
Respond --> End(["Done"])
```

**Diagram sources**
- [backend/routes/helm.js:1-254](file://backend/routes/helm.js#L1-L254)

**Section sources**
- [backend/routes/helm.js:1-254](file://backend/routes/helm.js#L1-L254)

### RFID Control and Real-Time Updates
- Dashboard fetches initial snapshot and subscribes to SSE for live updates.
- Control actions apply mode changes, publish commands to MQTT, and push updated snapshots to clients.
- MQTT bridge handles device telemetry and status, updating in-memory stats and triggering scan processing.

```mermaid
sequenceDiagram
participant FE as "DashboardPage.jsx"
participant API as "api.js"
participant BE as "routes/rfid.js"
participant STORE as "lib/rfidStore.js"
participant MQTT as "lib/mqttBridge.js"
FE->>API : GET /api/rfid/events
API->>BE : Start SSE stream
BE->>STORE : subscribe(snapshot)
STORE-->>BE : Snapshot updates
BE-->>FE : text/event-stream frames
FE->>API : POST /api/rfid/control
API->>BE : applyControl(mode)
BE->>STORE : Update mode/state
BE->>MQTT : publishCommand()
MQTT-->>BE : Command sent
BE-->>API : Result + snapshot
API-->>FE : Updated snapshot
```

**Diagram sources**
- [frontend/src/pages/DashboardPage.jsx:1-394](file://frontend/src/pages/DashboardPage.jsx#L1-L394)
- [frontend/src/lib/api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [backend/routes/rfid.js:1-117](file://backend/routes/rfid.js#L1-L117)
- [backend/lib/mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)

**Section sources**
- [backend/routes/rfid.js:1-117](file://backend/routes/rfid.js#L1-L117)
- [backend/lib/mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)
- [frontend/src/pages/DashboardPage.jsx:1-394](file://frontend/src/pages/DashboardPage.jsx#L1-L394)

### Database Connectivity and Migration
- Sequelize instance configured with MariaDB dialect, connection pooling, and timezone settings.
- Startup routine retries database connection until healthy, then starts MQTT bridge and SSE ping timer.
- Health endpoints expose service and database connectivity status.

```mermaid
flowchart TD
Init(["Backend start"]) --> ConnectDB["connectDatabase()"]
ConnectDB --> AuthOK{"Auth OK?"}
AuthOK --> |Yes| StartMQTT["startMqttBridge()"]
AuthOK --> |No| Retry["Retry with delay"]
StartMQTT --> StartSSE["startSsePing()"]
StartSSE --> Listen["app.listen(port)"]
```

**Diagram sources**
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)
- [backend/app.js:1-62](file://backend/app.js#L1-L62)

**Section sources**
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)
- [backend/app.js:1-62](file://backend/app.js#L1-L62)

## Dependency Analysis
- Frontend depends on:
  - React Router for page navigation.
  - LocalStorage for session persistence.
  - Fetch wrapper for authenticated API calls.
  - Toast provider for user feedback.
- Backend depends on:
  - Express routing for REST endpoints.
  - JWT middleware for authentication.
  - Sequelize ORM for MariaDB access.
  - MQTT client for IoT communication.
- Infrastructure depends on:
  - MariaDB container for persistent storage.
  - Mosquitto container for MQTT broker.

```mermaid
graph LR
FE_App["frontend/src/App.jsx"] --> FE_Dash["frontend/src/pages/DashboardPage.jsx"]
FE_Dash --> FE_API["frontend/src/lib/api.js"]
FE_API --> FE_Session["frontend/src/lib/session.js"]
FE_API --> BE_App["backend/app.js"]
BE_App --> BE_Auth["backend/routes/auth.js"]
BE_App --> BE_Helm["backend/routes/helm.js"]
BE_App --> BE_Rfid["backend/routes/rfid.js"]
BE_Rfid --> BE_MQTT["backend/lib/mqttBridge.js"]
BE_App --> BE_DB["backend/config/database.js"]
```

**Diagram sources**
- [frontend/src/App.jsx:1-22](file://frontend/src/App.jsx#L1-L22)
- [frontend/src/pages/DashboardPage.jsx:1-394](file://frontend/src/pages/DashboardPage.jsx#L1-L394)
- [frontend/src/lib/api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [frontend/src/lib/session.js:1-20](file://frontend/src/lib/session.js#L1-L20)
- [backend/app.js:1-62](file://backend/app.js#L1-L62)
- [backend/routes/auth.js:1-49](file://backend/routes/auth.js#L1-L49)
- [backend/routes/helm.js:1-254](file://backend/routes/helm.js#L1-L254)
- [backend/routes/rfid.js:1-117](file://backend/routes/rfid.js#L1-L117)
- [backend/lib/mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)

**Section sources**
- [docker-compose.yml:1-83](file://docker-compose.yml#L1-L83)

## Performance Considerations
- Connection Pooling: Sequelize pool configured with max connections, idle timeout, and acquire limits to handle concurrent queries efficiently.
- SSE Ping: Periodic keep-alive prevents proxy timeouts and ensures stable streaming to dashboards.
- Retained MQTT Commands: Devices receive last command immediately upon reconnect, reducing latency and ensuring idempotent operations.
- Query Optimization: Helmet trend and summary endpoints use grouped SQL aggregation and date arithmetic to minimize client-side processing.
- Error Handling: Centralized failure utilities return consistent JSON errors, enabling predictable client-side handling and retry logic.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Backend Health Checks
  - Use `/api/health` and `/api/health/database` to verify service and database connectivity.
  - If database is disconnected, check environment variables and container health status.
- Authentication Issues
  - Ensure JWT_SECRET is set and matches between login and verification.
  - Verify Authorization header format or SSE query token when applicable.
- MQTT Connectivity
  - Confirm broker URL and topic base configuration.
  - Monitor bridge logs for subscription and publish errors.
  - Ensure devices publish telemetry and status topics correctly.
- Frontend Errors
  - Unauthorized responses trigger session clearing and redirect to login.
  - Network failures show alert banners with retry action.
  - Toast notifications provide immediate feedback for successful operations.

**Section sources**
- [backend/app.js:1-62](file://backend/app.js#L1-L62)
- [backend/lib/auth.js:1-31](file://backend/lib/auth.js#L1-L31)
- [backend/lib/mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)
- [frontend/src/lib/api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [frontend/src/components/ui/ToastProvider.jsx:1-79](file://frontend/src/components/ui/ToastProvider.jsx#L1-L79)

## Conclusion
HelmTrack RFID combines a minimal, high-contrast design system with a robust real-time architecture tailored for factory operations. The visual tokens ensure clarity under industrial lighting, while the backend reliably processes RFID telemetry, manages helmet lifecycle states, and communicates with IoT devices via MQTT. Engineers can extend functionality through well-defined routes and services, and operators benefit from intuitive dashboards with immediate feedback and accurate metrics.

[No sources needed since this section summarizes without analyzing specific files]