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
- [backend/routes/auth.js](file://backend/routes/auth.js)
- [backend/routes/users.js](file://backend/routes/users.js)
- [backend/models/user.js](file://backend/models/user.js)
- [backend/database/migrations/20261201100114-create-users.js](file://backend/database/migrations/20261201100114-create-users.js)
- [frontend/src/App.jsx](file://frontend/src/App.jsx)
- [frontend/src/pages/LoginPage.jsx](file://frontend/src/pages/LoginPage.jsx)
- [frontend/src/pages/RegisterPage.jsx](file://frontend/src/pages/RegisterPage.jsx)
- [frontend/src/pages/DashboardPage.jsx](file://frontend/src/pages/DashboardPage.jsx)
- [frontend/src/lib/session.js](file://frontend/src/lib/session.js)
- [backend/lib/mqttBridge.js](file://backend/lib/mqttBridge.js)
- [backend/lib/helmService.js](file://backend/lib/helmService.js)
- [backend/lib/rfidStore.js](file://backend/lib/rfidStore.js)
- [backend/routes/rfid.js](file://backend/routes/rfid.js)
- [frontend/src/components/MonitorStats.jsx](file://frontend/src/components/MonitorStats.jsx)
- [frontend/src/components/DevicePanels.jsx](file://frontend/src/components/DevicePanels.jsx)
- [mqtt/mosquitto.conf](file://mqtt/mosquitto.conf)
</cite>

## Update Summary
**Changes Made**
- Updated Introduction to reflect transformation from simple starter template to complete RFID-based helmet tracking system with real-time MQTT communication
- Enhanced Project Structure section to include MQTT broker service and RFID monitoring components
- Added new Real-time Communication Architecture section covering MQTT integration and SSE streaming
- Updated Core Components to include RFID device management, helmet tracking, and real-time monitoring
- Revised Architecture Overview to show complete RFID workflow from ESP32 devices through MQTT to dashboard
- Added RFID Helmet Tracking Features section documenting the production-ready monitoring solution
- Updated Dependency Analysis to include MQTT client and real-time communication packages
- Enhanced Troubleshooting Guide with MQTT-specific issues and RFID device connectivity problems

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Containerized Microservices Architecture](#containerized-microservices-architecture)
4. [Real-time Communication Architecture](#real-time-communication-architecture)
5. [Authentication & Security Architecture](#authentication--security-architecture)
6. [Core Components](#core-components)
7. [RFID Helmet Tracking Features](#rfid-helmet-tracking-features)
8. [Architecture Overview](#architecture-overview)
9. [Database Integration](#database-integration)
10. [Detailed Component Analysis](#detailed-component-analysis)
11. [Dependency Analysis](#dependency-analysis)
12. [Performance Considerations](#performance-considerations)
13. [Troubleshooting Guide](#troubleshooting-guide)
14. [Conclusion](#conclusion)

## Introduction
This project has evolved from a simple Express + React starter template into a comprehensive RFID-based helmet tracking system featuring real-time MQTT communication, complete user authentication, and production-ready monitoring capabilities. The application now provides a full-stack solution for managing helmet inventory with barcode scanning capabilities while maintaining the containerized microservices architecture that combines an Express backend with a React frontend built using Vite.

The enhanced stack includes Node.js, Express, React, Vite, MariaDB, Docker Compose, JWT authentication, bcrypt password hashing, MQTT messaging, and comprehensive real-time monitoring. The system demonstrates contemporary development patterns with clear separation of concerns, including database integration with MariaDB through Sequelize ORM, automated migrations using Umzug, secure user authentication workflows, and real-time device communication via MQTT protocol.

**Section sources**
- [README.md:1-170](file://README.md#L1-L170)
- [docker-compose.yml:1-83](file://docker-compose.yml#L1-L83)

## Project Structure
The workspace follows a modern monorepo structure with clear separation between services and enhanced RFID tracking functionality:

- `backend/`: Contains the Express server, database configuration, migrations, models, authentication routes, and RFID processing logic
- `frontend/`: Contains the React application, Vite build tooling, authentication pages, dashboard components, and real-time monitoring interfaces
- `mqtt/`: Contains Mosquitto MQTT broker configuration for device communication
- `docker-compose.yml`: Orchestrates all services including MariaDB database and MQTT broker
- Root-level configuration files for development workflow

```mermaid
graph TB
Root["Repository Root"] --> Backend["backend/"]
Root --> Frontend["frontend/"]
Root --> Mqtt["mqtt/"]
Root --> Compose["docker-compose.yml"]
subgraph "Backend Service"
BApp["app.js"]
BAuth["routes/auth.js"]
BUUsers["routes/users.js"]
BRfid["routes/rfid.js"]
BConfig["config/database.js"]
BMigrations["database/migrations/"]
BModels["models/"]
BScrips["scripts/migrate.js"]
BMQTT["lib/mqttBridge.js"]
BHelm["lib/helmService.js"]
BRFID["lib/rfidStore.js"]
BDocker["Dockerfile"]
end
subgraph "Frontend Service"
FMain["src/main.jsx"]
FApp["src/App.jsx"]
FLP["pages/LoginPage.jsx"]
FRP["pages/RegisterPage.jsx"]
FDash["pages/DashboardPage.jsx"]
FMonitor["components/MonitorStats.jsx"]
FDevice["components/DevicePanels.jsx"]
FSess["lib/session.js"]
FDocker["Dockerfile"]
end
subgraph "MQTT Broker Service"
Mosquitto["Eclipse Mosquitto 2"]
MConf["mosquitto.conf"]
end
subgraph "Database Service"
DBMaria["MariaDB 11.4"]
DBData["Persistent Volume"]
end
Backend --> BApp
Backend --> BAuth
Backend --> BUUsers
Backend --> BRfid
Backend --> BConfig
Backend --> BMigrations
Backend --> BModels
Backend --> BScrips
Backend --> BMQTT
Backend --> BHelm
Backend --> BRFID
Backend --> BDocker
Frontend --> FMain
Frontend --> FApp
Frontend --> FLP
Frontend --> FRP
Frontend --> FDash
Frontend --> FMonitor
Frontend --> FDevice
Frontend --> FSess
Frontend --> FDocker
Mqtt --> Mosquitto
Mqtt --> MConf
Compose --> DBMaria
Compose --> Mosquitto
DBMaria --> DBData
```

**Diagram sources**
- [docker-compose.yml:3-83](file://docker-compose.yml#L3-L83)
- [backend/app.js:1-62](file://backend/app.js#L1-L62)
- [backend/lib/mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)
- [mqtt/mosquitto.conf:1-8](file://mqtt/mosquitto.conf#L1-L8)

**Section sources**
- [README.md:10-61](file://README.md#L10-L61)
- [docker-compose.yml:1-83](file://docker-compose.yml#L1-L83)

## Containerized Microservices Architecture
The application implements a containerized microservices architecture where each service runs in its own isolated container with dedicated resources and networking, enhanced with MQTT messaging capabilities.

### Services Overview
| Service | Technology | Port | Purpose |
|---------|------------|------|---------|
| `frontend` | Node 22 + Vite dev server | 5173 | React SPA with hot reloading, authentication UI, and real-time monitoring |
| `backend` | Node 22 + Express | 3000 | REST API with database connectivity, JWT authentication, and MQTT bridge |
| `mqtt` | Eclipse Mosquitto 2 | 1883 | MQTT broker for real-time device communication |
| `db` | MariaDB 11.4 | 3309 (forwarded to 3306) | Relational database with persistent storage |

### Container Orchestration
Docker Compose manages service dependencies, networking, and data persistence with MQTT integration:

- **Service Dependencies**: Frontend depends on backend, backend depends on healthy database and MQTT broker
- **Volume Management**: Persistent storage for MariaDB data and node_modules caching
- **Health Checks**: Database health monitoring ensures proper startup sequence
- **Environment Configuration**: Centralized environment variables for consistent configuration including JWT secrets and MQTT connection settings

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Compose as "Docker Compose"
participant DB as "MariaDB Container"
participant MQTT as "MQTT Broker Container"
participant BE as "Backend Container"
participant FE as "Frontend Container"
Dev->>Compose : docker compose up --build
Compose->>DB : Start MariaDB container
DB-->>Compose : Health check passes
Compose->>MQTT : Start Mosquitto broker
Compose->>BE : Start Backend with DB and MQTT connection
BE->>DB : Connect to database
BE->>MQTT : Subscribe to RFID topics
DB-->>BE : Connection established
MQTT-->>BE : Device telemetry messages
Compose->>FE : Start Frontend with proxy config
FE->>BE : Proxy /api requests
BE-->>FE : JSON responses with JWT tokens
FE-->>Dev : React application with real-time monitoring
```

**Diagram sources**
- [docker-compose.yml:3-83](file://docker-compose.yml#L3-L83)

**Section sources**
- [README.md:10-37](file://README.md#L10-L37)
- [docker-compose.yml:1-83](file://docker-compose.yml#L1-L83)

## Real-time Communication Architecture
The application implements a sophisticated real-time communication system using MQTT protocol for device-to-server communication and Server-Sent Events (SSE) for server-to-client updates.

### MQTT Integration
The backend serves as an MQTT client that subscribes to device telemetry and status topics while publishing control commands to ESP32 devices:

- **Device Telemetry**: Subscribes to `rsv/rfid/<device>/telemetry` topic for RFID scan data, RSSI values, and device counters
- **Device Status**: Monitors `rsv/rfid/<device>/status` topic for online/offline state changes
- **Command Publishing**: Publishes scan control commands to `rsv/rfid/<device>/cmd` topic with QoS 1 and retained messages
- **Connection Management**: Automatic reconnection handling with configurable timeout settings

### Server-Sent Events (SSE)
The backend provides real-time updates to connected dashboards through SSE streams:

- **Live Streaming**: Pushes RFID snapshot updates to all connected clients every 20 seconds
- **Connection Management**: Automatic cleanup of disconnected clients with retry mechanisms
- **State Broadcasting**: Efficient broadcasting of state changes to multiple subscribers
- **Ping Mechanism**: Heartbeat pings to maintain connection health

```mermaid
sequenceDiagram
participant ESP32 as "ESP32 Device"
participant MQTT as "MQTT Broker"
participant BE as "Backend Server"
participant SSE as "SSE Stream"
participant Dashboard as "Dashboard UI"
ESP32->>MQTT : Publish telemetry (topic : rsv/rfid/device/telemetry)
MQTT->>BE : Forward message to subscribed client
BE->>BE : Process RFID data and update store
BE->>SSE : Broadcast snapshot update
SSE->>Dashboard : Send real-time update
Dashboard->>Dashboard : Refresh UI with new data
Dashboard->>BE : POST control command
BE->>MQTT : Publish command (topic : rsv/rfid/device/cmd)
MQTT->>ESP32 : Deliver command to device
ESP32->>MQTT : Acknowledge command execution
MQTT->>BE : Forward acknowledgment
BE->>SSE : Update command status
SSE->>Dashboard : Display command result
```

**Diagram sources**
- [backend/lib/mqttBridge.js:18-85](file://backend/lib/mqttBridge.js#L18-L85)
- [backend/routes/rfid.js:18-70](file://backend/routes/rfid.js#L18-L70)
- [backend/lib/rfidStore.js:51-74](file://backend/lib/rfidStore.js#L51-L74)

**Section sources**
- [backend/lib/mqttBridge.js:1-130](file://backend/lib/mqttBridge.js#L1-L130)
- [backend/routes/rfid.js:1-117](file://backend/routes/rfid.js#L1-L117)
- [backend/lib/rfidStore.js:1-404](file://backend/lib/rfidStore.js#L1-L404)

## Authentication & Security Architecture
The application implements a comprehensive authentication system using JWT (JSON Web Tokens) with bcrypt password hashing and secure session management.

### Authentication Flow
The system provides a complete user lifecycle from registration through authenticated dashboard access:

- **User Registration**: Secure account creation with password validation and email uniqueness
- **Login Authentication**: Email/password verification with JWT token generation
- **Session Management**: Client-side token storage with automatic routing protection
- **Protected Routes**: Dashboard access requires valid authentication tokens

### Security Implementation
- **Password Hashing**: bcrypt with configurable salt rounds for secure password storage
- **JWT Tokens**: Signed tokens with configurable expiration times containing user identity
- **Input Validation**: Comprehensive request validation for all user inputs
- **Error Handling**: Generic error messages to prevent information leakage

```mermaid
sequenceDiagram
participant User as "User"
participant FE as "Frontend App"
participant AuthAPI as "Auth API"
participant DB as "Database"
User->>FE : Register form submission
FE->>AuthAPI : POST /api/users (registration)
AuthAPI->>DB : Create user with hashed password
DB-->>AuthAPI : User created
AuthAPI-->>FE : Success response
User->>FE : Login form submission
FE->>AuthAPI : POST /api/auth/login
AuthAPI->>DB : Verify credentials
DB-->>AuthAPI : User data
AuthAPI-->>FE : JWT token + user info
FE->>FE : Store session in localStorage
FE->>FE : Navigate to dashboard
User->>FE : Access protected route
FE->>FE : Validate session token
FE-->>User : Display dashboard content
```

**Diagram sources**
- [backend/routes/auth.js:21-46](file://backend/routes/auth.js#L21-L46)
- [backend/routes/users.js:94-111](file://backend/routes/users.js#L94-L111)
- [frontend/src/pages/LoginPage.jsx:18-43](file://frontend/src/pages/LoginPage.jsx#L18-L43)
- [frontend/src/pages/RegisterPage.jsx:19-54](file://frontend/src/pages/RegisterPage.jsx#L19-L54)

**Section sources**
- [backend/routes/auth.js:1-49](file://backend/routes/auth.js#L1-L49)
- [backend/routes/users.js:1-170](file://backend/routes/users.js#L1-L170)
- [frontend/src/lib/session.js:1-20](file://frontend/src/lib/session.js#L1-L20)

## Core Components

### Backend Service (Express + MariaDB + JWT + MQTT)
A production-ready Express server with comprehensive database integration, authentication, and real-time MQTT communication:

- **API Endpoints**: Health checks, authentication endpoints, user management, RFID control, and helmet tracking APIs
- **Authentication System**: JWT-based authentication with bcrypt password hashing
- **Database Layer**: Sequelize ORM with MariaDB dialect and connection pooling
- **Migration System**: Automated schema management with Umzug
- **MQTT Bridge**: Real-time device communication with ESP32 RFID readers
- **Container Optimization**: Alpine-based images with development mode support

### Frontend Service (React + Vite + Auth + Real-time Monitoring)
A modern single-page application with authentication, RFID monitoring, and helmet tracking:

- **Authentication Pages**: Login and registration forms with client-side validation
- **Protected Dashboard**: Route protection based on authentication status
- **Real-time Monitoring**: Live RFID device status, statistics, and scan results via SSE
- **Helmet Management**: Complete CRUD operations for helmet inventory tracking
- **Hot Reloading**: Instant feedback during development with file watching
- **API Proxying**: Seamless communication with backend during development
- **Build Optimization**: Production-ready builds with code splitting

### MQTT Broker Service (Eclipse Mosquitto)
A lightweight MQTT broker for IoT device communication:

- **Version Control**: Eclipse Mosquitto 2 with anonymous authentication for development
- **Configuration**: Custom mosquitto.conf with listener setup and persistence disabled
- **Development Focus**: Optimized for local development without security overhead
- **Port Management**: Configurable port forwarding through Docker Compose

### Database Service (MariaDB)
A robust relational database with persistent storage:

- **Version Control**: MariaDB 11.4 with health checking
- **Data Persistence**: Named volumes for data durability
- **Connection Pooling**: Optimized for concurrent connections
- **Security**: Configurable user credentials and root access

**Section sources**
- [backend/app.js:1-62](file://backend/app.js#L1-L62)
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)
- [backend/scripts/migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)
- [frontend/package.json:1-25](file://frontend/package.json#L1-L25)
- [mqtt/mosquitto.conf:1-8](file://mqtt/mosquitto.conf#L1-L8)

## RFID Helmet Tracking Features
The application includes a comprehensive RFID-based helmet tracking system for production environments with real-time monitoring and device management.

### Device Communication Protocol
- **MQTT Topics**: Standardized topic structure for telemetry, status, and commands
- **Telemetry Data**: EPC codes, RSSI signal strength, packet counts, and device identifiers
- **Status Updates**: Online/offline detection with last seen timestamps
- **Command Interface**: Single scan, multi scan, and idle modes with sequence numbers

### Helmet Lifecycle Management
- **Registration Mode**: Accepts new EPC tags and prompts for color and variant selection
- **Finish Good Mode**: Marks helmets as completed with timestamp recording
- **Loading Mode**: Records helmets leaving the facility with exit timestamps
- **Status Transitions**: Conditional updates ensuring one status change per helmet

### Real-time Monitoring Dashboard
- **Device Status**: Live online/offline indicators with connection quality metrics
- **Scan Statistics**: Total packets, unique tags, duplicate detection, and read counts
- **Activity Feed**: Recent RFID scans with timestamps and signal strength
- **Control Interface**: Remote device control with command confirmation

### Data Processing and Storage
- **Duplicate Detection**: Server-side deduplication window to prevent duplicate reads
- **Tag Indexing**: In-memory tag tracking with automatic cleanup of old entries
- **Scan Logging**: Persistent database records of all scan attempts and results
- **Statistical Aggregation**: Real-time counters for operational analytics

```mermaid
flowchart TD
Start(["ESP32 Device"]) --> MQTT["MQTT Broker"]
MQTT --> Backend["Backend Server"]
Backend --> Process["Process RFID Scan"]
Process --> CheckMode{"Record Mode Active?"}
CheckMode --> |No| Reject["Reject - No Mode Selected"]
CheckMode --> |Yes| Decide["Decide Action Based on Mode"]
Decide --> Register{"Registration Mode?"}
Register --> |Yes| NewTag{"New Tag?"}
NewTag --> |Yes| Prompt["Prompt for Color/Variant"]
NewTag --> |No| Reject["Reject - Already Registered"]
Register --> |No| FinishGood{"Finish Good Mode?"}
FinishGood --> |Yes| StatusCheck{"Current Status?"}
StatusCheck --> |terdaftar| MoveToFinishGood["Move to finish_good"]
StatusCheck --> |finish_good| Ignore["Ignore - Already Finished"]
StatusCheck --> |keluar| Reject["Reject - Already Exited"]
FinishGood --> |No| Load{"Loading Mode?"}
Load --> |Yes| StatusCheck2{"Current Status?"}
StatusCheck2 --> |finish_good| MoveToExit["Move to keluar"]
StatusCheck2 --> |terdaftar| Reject["Reject - Not Finished Good"]
StatusCheck2 --> |keluar| Ignore["Ignore - Already Exited"]
Load --> |No| Reject["Reject - Invalid Mode"]
Prompt --> SaveHelm["Save Helmet Record"]
MoveToFinishGood --> LogScan["Log Scan Result"]
MoveToExit --> LogScan
SaveHelm --> LogScan
LogScan --> UpdateStats["Update Statistics"]
UpdateStats --> Broadcast["Broadcast to Dashboard"]
Broadcast --> Dashboard["Real-time Dashboard Update"]
```

**Diagram sources**
- [backend/lib/helmService.js:44-116](file://backend/lib/helmService.js#L44-L116)
- [backend/lib/rfidStore.js:127-273](file://backend/lib/rfidStore.js#L127-L273)

**Section sources**
- [README.md:84-109](file://README.md#L84-L109)
- [backend/lib/helmService.js:1-117](file://backend/lib/helmService.js#L1-L117)
- [backend/lib/rfidStore.js:1-404](file://backend/lib/rfidStore.js#L1-L404)
- [frontend/src/components/MonitorStats.jsx:1-84](file://frontend/src/components/MonitorStats.jsx#L1-L84)

## Architecture Overview
The application follows a modern microservices pattern with clear service boundaries and containerized deployment, enhanced with comprehensive authentication, RFID tracking, and real-time communication:

```mermaid
graph TB
Client["Browser"] --> FE["Frontend Service<br/>Vite Dev Server:5173"]
FE --> BE["Backend Service<br/>Express API:3000"]
BE --> DB["Database Service<br/>MariaDB:3306"]
BE --> MQTT["MQTT Broker<br/>Mosquitto:1883"]
ESP32["ESP32 Devices"] --> MQTT
subgraph "Authentication Flow"
AuthPages["Auth Pages<br/>Login/Register"]
ProtectedRoutes["Protected Routes<br/>Dashboard Only"]
TokenStorage["JWT Token<br/>localStorage"]
end
subgraph "Real-time Communication"
SSEStream["SSE Stream<br/>Real-time Updates"]
MQTTBridge["MQTT Bridge<br/>Device Communication"]
EventStore["Event Store<br/>In-memory State"]
end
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
FE --> AuthPages
AuthPages --> ProtectedRoutes
ProtectedRoutes --> BE
FE --> TokenStorage
FE --> SSEStream
BE --> DB
BE --> MQTTBridge
MQTTBridge --> EventStore
ESP32 --> MQTT
```

### Communication Patterns
- **Frontend-to-Backend**: HTTP REST API calls via Vite proxy in development
- **Authentication Flow**: JWT token exchange with secure session management
- **Backend-to-Database**: Sequelize ORM with connection pooling and retry logic
- **Backend-to-MQTT**: MQTT client for real-time device communication
- **Device-to-Server**: MQTT protocol for bidirectional communication with ESP32 devices
- **Server-to-Client**: SSE streaming for real-time dashboard updates

**Diagram sources**
- [frontend/vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)
- [backend/config/database.js:4-26](file://backend/config/database.js#L4-L26)
- [backend/lib/mqttBridge.js:18-85](file://backend/lib/mqttBridge.js#L18-L85)
- [backend/routes/rfid.js:18-70](file://backend/routes/rfid.js#L18-L70)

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

### Backend: Express Server with Authentication, Database Integration & MQTT Bridge
Responsibilities:
- Initialize Express application with JSON middleware
- Configure and connect to MariaDB database
- Provide health check endpoints for monitoring
- Handle authentication and user management APIs
- Manage database migrations on startup
- Implement JWT token generation and validation
- Establish MQTT bridge for device communication
- Process RFID scans and manage helmet lifecycle
- Serve real-time updates via SSE streams

```mermaid
flowchart TD
Start(["Server Start"]) --> LoadEnv["Load Environment Variables"]
LoadEnv --> InitExpress["Initialize Express App"]
InitExpress --> SetupMiddleware["Setup JSON Middleware"]
SetupMiddleware --> ConnectDB["Connect to Database"]
ConnectDB --> RegisterRoutes["Register API Routes"]
RegisterRoutes --> AuthRoutes["Auth Routes (/api/auth)"]
RegisterRoutes --> UserRoutes["User Routes (/api/users)"]
RegisterRoutes --> RfidRoutes["RFID Routes (/api/rfid)"]
AuthRoutes --> StartListening["Listen on Port"]
UserRoutes --> StartListening
RfidRoutes --> StartListening
StartListening --> StartMQTT["Start MQTT Bridge"]
StartMQTT --> StartSSE["Start SSE Ping"]
StartSSE --> Ready(["Ready to Serve Requests"])
```

**Diagram sources**
- [backend/app.js:1-62](file://backend/app.js#L1-L62)
- [backend/config/database.js:28-45](file://backend/config/database.js#L28-L45)
- [backend/lib/mqttBridge.js:18-85](file://backend/lib/mqttBridge.js#L18-L85)

**Section sources**
- [backend/app.js:1-62](file://backend/app.js#L1-L62)
- [backend/package.json:1-24](file://backend/package.json#L1-L24)

### Frontend: React Application with Authentication, Real-time Monitoring & Helmet Management
Responsibilities:
- Mount React application into DOM
- Provide development-time API proxying
- Handle authentication state and protected routing
- Manage user registration and login workflows
- Connect to SSE streams for real-time RFID updates
- Display live device status and scan statistics
- Implement helmet registration and management interfaces
- Optimize build process for production deployment

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant App as "React App"
participant Auth as "Auth Pages"
participant Dashboard as "Dashboard"
participant SSE as "SSE Stream"
participant Proxy as "API Proxy"
participant Backend as "Express API"
Browser->>Vite : Request index.html
Vite-->>Browser : Serve HTML + JS bundle
Browser->>App : Initialize React app
App->>Auth : Render login/register pages
Auth->>Proxy : POST /api/auth/login
Proxy->>Backend : Forward to localhost : 3000
Backend-->>Proxy : JWT token + user info
Proxy-->>Auth : Auth response
Auth-->>App : Update auth state
App->>Dashboard : Navigate to protected route
Dashboard->>SSE : Connect to /api/rfid/events
SSE->>Backend : Establish SSE connection
Backend-->>SSE : Real-time RFID updates
SSE-->>Dashboard : Push snapshot updates
Dashboard->>Proxy : GET /api/users
Proxy->>Backend : Forward to localhost : 3000
Backend-->>Proxy : User data
Proxy-->>Dashboard : User data
Dashboard-->>Browser : Render dashboard UI with live data
```

**Diagram sources**
- [frontend/src/main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [frontend/src/App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [frontend/src/pages/LoginPage.jsx:18-43](file://frontend/src/pages/LoginPage.jsx#L18-L43)
- [frontend/src/pages/DashboardPage.jsx:88-102](file://frontend/src/pages/DashboardPage.jsx#L88-L102)

**Section sources**
- [frontend/package.json:1-25](file://frontend/package.json#L1-L25)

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
The project uses modern, well-maintained dependencies optimized for both development and production environments, with enhanced authentication, security, and real-time communication packages.

### Backend Dependencies
- **express**: Web framework for routing and middleware
- **sequelize**: ORM for database abstraction and query building
- **mariadb**: Native MariaDB driver for optimal performance
- **umzug**: Migration management system for schema versioning
- **dotenv**: Environment variable management
- **jsonwebtoken**: JWT token generation and validation
- **bcrypt**: Password hashing and comparison
- **mqtt**: MQTT client for IoT device communication
- **@vitejs/plugin-react**: Official React plugin for Vite

### Frontend Dependencies
- **react**: Modern UI library with hooks and concurrent features
- **react-dom**: DOM bindings for React applications
- **react-router-dom**: Client-side routing with protected routes
- **vite**: Next-generation build tool with instant HMR
- **oxlint**: Fast linting tool for code quality

```mermaid
graph LR
subgraph "Backend Stack"
E["express"]
S["sequelize"]
M["mariadb"]
U["umzug"]
D["dotenv"]
J["jsonwebtoken"]
B["bcrypt"]
MQ["mqtt"]
end
subgraph "Frontend Stack"
R["react"]
RD["react-dom"]
RR["react-router-dom"]
V["vite"]
RP["@vitejs/plugin-react"]
OL["oxlint"]
end
App["app.js"] --> E
App --> S
S --> M
Scripts["migrate.js"] --> U
Scripts --> S
Auth["auth.js"] --> J
Auth --> B
Users["users.js"] --> B
MQTT["mqttBridge.js"] --> MQ
Main["main.jsx"] --> R
Main --> RD
Router["App.jsx"] --> RR
ViteCfg["vite.config.js"] --> RP
ViteCfg --> V
```

**Diagram sources**
- [backend/package.json:13-22](file://backend/package.json#L13-L22)
- [frontend/package.json:12-23](file://frontend/package.json#L12-L23)

**Section sources**
- [backend/package.json:1-24](file://backend/package.json#L1-L24)
- [frontend/package.json:1-25](file://frontend/package.json#L1-L25)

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
- **JWT Token Validation**: Stateless authentication for improved scalability
- **MQTT Reconnection**: Automatic reconnection with exponential backoff
- **SSE Connection Management**: Efficient cleanup of disconnected clients

### Scalability Considerations
- **Horizontal Scaling**: Stateless services can be easily scaled horizontally
- **Database Scaling**: MariaDB supports replication and clustering
- **Caching Strategy**: Ready for Redis or other caching layers
- **Load Balancing**: Container orchestration supports load balancing
- **Session Management**: Stateless JWT tokens enable horizontal scaling
- **MQTT Broker Scaling**: Multiple brokers for high-throughput scenarios
- **In-memory State**: RFID statistics optimized for fast access patterns

## Troubleshooting Guide
### Container Issues
- **Service Not Starting**: Check Docker logs with `docker compose logs -f <service>`
- **Port Conflicts**: Modify port mappings in `.env` file for conflicting ports
- **Database Connection Failures**: Verify MariaDB health check and network connectivity
- **Volume Permission Issues**: Ensure proper file permissions for mounted directories

### Authentication Issues
- **JWT Secret Missing**: Ensure `JWT_SECRET` is set in environment variables
- **Token Expiration**: Check `JWT_EXPIRES_IN` configuration for appropriate token lifetime
- **Password Hashing Errors**: Verify bcrypt compatibility and salt round configuration
- **Session Storage Issues**: Check browser localStorage availability and permissions

### MQTT Communication Issues
- **Broker Connection Failures**: Verify MQTT_URL environment variable and broker service health
- **Topic Subscription Errors**: Check MQTT_TOPIC_BASE configuration and device topic structure
- **Message Delivery Issues**: Verify QoS settings and retained message configuration
- **Device Connectivity**: Ensure ESP32 devices are publishing to correct topics with valid JSON payloads

### RFID Device Issues
- **Device Offline Status**: Check device power supply and WiFi connectivity
- **Scan Data Not Received**: Verify device is publishing telemetry data to MQTT broker
- **Command Execution Failures**: Check command sequence numbers and device state
- **Signal Strength Issues**: Monitor RSSI values and adjust antenna positioning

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
docker compose logs -f mqtt

# Access database directly
docker compose exec db mariadb -uapp -psecret app

# Check migration status
docker compose exec backend npm run db:status

# Restart specific service
docker compose restart backend

# Test authentication endpoints
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"password123"}'

# Test MQTT connectivity
docker compose exec mqtt mosquitto_sub -t "rsv/rfid/#" -v

# Check RFID events stream
curl -N http://localhost:3000/api/rfid/events?token=YOUR_JWT_TOKEN
```

**Section sources**
- [README.md:27-37](file://README.md#L27-L37)
- [docker-compose.yml:16-21](file://docker-compose.yml#L16-L21)

## Conclusion
This transformed application represents a significant evolution from a simple starter template to a comprehensive RFID-based helmet tracking system with full authentication capabilities and real-time monitoring. The addition of MQTT messaging, bcrypt password security, SSE streaming, and a complete user workflow from registration through dashboard access demonstrates modern full-stack development practices.

The system maintains the original benefits of containerized microservices architecture while adding enterprise-grade security features, real-time device communication, and comprehensive helmet tracking capabilities. The separation of concerns between frontend, backend, database, and MQTT services enables independent scaling, testing, and deployment while maintaining development simplicity through Docker Compose orchestration.

The integration of MariaDB with Sequelize ORM and Umzug migrations provides a robust foundation for data-driven applications, while the MQTT bridge enables real-time communication with ESP32 devices. The containerized approach ensures consistency across development, staging, and production environments. Beginners benefit from the clear separation of concerns and comprehensive documentation, while experienced developers gain a production-ready template that can be extended with additional services, advanced authentication methods, caching layers, and monitoring tools.

The architecture supports modern development practices including continuous integration, automated testing, and blue-green deployments, making it suitable for both learning purposes and production applications. The RFID helmet tracking features provide practical business value while demonstrating real-world application patterns for IoT device communication, real-time monitoring, and inventory management workflows.