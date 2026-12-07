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
- [frontend/src/lib/session.js](file://frontend/src/lib/session.js)
- [backend/lib/mqttBridge.js](file://backend/lib/mqttBridge.js)
- [backend/lib/helmService.js](file://backend/lib/helmService.js)
- [backend/lib/rfidStore.js](file://backend/lib/rfidStore.js)
- [backend/routes/rfid.js](file://backend/routes/rfid.js)
- [frontend/src/components/MonitorStats.jsx](file://frontend/src/components/MonitorStats.jsx)
- [frontend/src/components/DevicePanels.jsx](file://frontend/src/components/DevicePanels.jsx)
- [mqtt/mosquitto.conf](file://mqtt/mosquitto.conf)
- [frontend/src/components/AppShell.jsx](file://frontend/src/components/AppShell.jsx)
- [frontend/src/pages/ScanPage.jsx](file://frontend/src/pages/ScanPage.jsx)
- [frontend/src/pages/DevicePage.jsx](file://frontend/src/pages/DevicePage.jsx)
- [frontend/src/components/HelmResumeTab.jsx](file://frontend/src/components/HelmResumeTab.jsx)
- [frontend/src/components/HelmDataTab.jsx](file://frontend/src/components/HelmDataTab.jsx)
- [frontend/src/lib/helm.js](file://frontend/src/lib/helm.js)
- [backend/routes/helm.js](file://backend/routes/helm.js)
</cite>

## Update Summary
**Changes Made**
- Updated Introduction to reflect the modernized shell-based UI architecture with responsive design and dedicated device management interface
- Enhanced Project Structure section to include new shell components, mode-specific scan pages, and comprehensive helmet production tracking
- Added new Modernized Shell Architecture section covering the responsive sidebar navigation and mode-separated workflows
- Updated Core Components to include AppShell navigation system, dedicated DevicePage for device management, and mode-specific ScanPage implementations
- Revised Helmet Production Tracking section to document the comprehensive resume functionality and per-product analytics
- Updated Architecture Overview to show the complete workflow from separated scan modes through device management to production analytics
- Enhanced RFID Helmet Tracking Features section with detailed mode-specific processing rules and resume analytics

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Containerized Microservices Architecture](#containerized-microservices-architecture)
4. [Modernized Shell Architecture](#modernized-shell-architecture)
5. [Real-time Communication Architecture](#real-time-communication-architecture)
6. [Authentication & Security Architecture](#authentication--security-architecture)
7. [Core Components](#core-components)
8. [Mode-Separated Scan Workflows](#mode-separated-scan-workflows)
9. [Dedicated Device Management Interface](#dedicated-device-management-interface)
10. [Comprehensive Helmet Production Tracking](#comprehensive-helmet-production-tracking)
11. [Architecture Overview](#architecture-overview)
12. [Database Integration](#database-integration)
13. [Detailed Component Analysis](#detailed-component-analysis)
14. [Dependency Analysis](#dependency-analysis)
15. [Performance Considerations](#performance-considerations)
16. [Troubleshooting Guide](#troubleshooting-guide)
17. [Conclusion](#conclusion)

## Introduction
This project has evolved from a simple Express + React starter template into a comprehensive RFID-based helmet tracking system featuring real-time MQTT communication, complete user authentication, and production-ready monitoring capabilities with a modernized shell-based UI architecture. The application now provides a full-stack solution for managing helmet inventory with barcode scanning capabilities while maintaining the containerized microservices architecture that combines an Express backend with a React frontend built using Vite.

The enhanced stack includes Node.js, Express, React, Vite, MariaDB, Docker Compose, JWT authentication, bcrypt password hashing, MQTT messaging, and comprehensive real-time monitoring. The system demonstrates contemporary development patterns with clear separation of concerns, including database integration with MariaDB through Sequelize ORM, automated migrations using Umzug, secure user authentication workflows, real-time device communication via MQTT protocol, and a responsive shell-based UI with mode-separated scan workflows.

**Section sources**
- [README.md:1-170](file://README.md#L1-L170)
- [docker-compose.yml:1-83](file://docker-compose.yml#L1-L83)

## Project Structure
The workspace follows a modern monorepo structure with clear separation between services and enhanced RFID tracking functionality, now featuring a sophisticated shell-based UI architecture:

- `backend/`: Contains the Express server, database configuration, migrations, models, authentication routes, and RFID processing logic
- `frontend/`: Contains the React application, Vite build tooling, authentication pages, dashboard components, real-time monitoring interfaces, and the new shell-based navigation system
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
BHelm["routes/helm.js"]
BConfig["config/database.js"]
BMigrations["database/migrations/"]
BModels["models/"]
BScrips["scripts/migrate.js"]
BMQTT["lib/mqttBridge.js"]
BHelmService["lib/helmService.js"]
BRFID["lib/rfidStore.js"]
BDocker["Dockerfile"]
end
subgraph "Frontend Service - Shell Architecture"
FMain["src/main.jsx"]
FApp["src/App.jsx"]
FShell["components/AppShell.jsx"]
FAuthLayout["components/AuthLayout.jsx"]
FLP["pages/LoginPage.jsx"]
FRP["pages/RegisterPage.jsx"]
FScan["pages/ScanPage.jsx"]
FDevice["pages/DevicePage.jsx"]
FHelmData["components/HelmDataTab.jsx"]
FHelmResume["components/HelmResumeTab.jsx"]
FDevicePanels["components/DevicePanels.jsx"]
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
Backend --> BHelm
Backend --> BConfig
Backend --> BMigrations
Backend --> BModels
Backend --> BScrips
Backend --> BMQTT
Backend --> BHelmService
Backend --> BRFID
Backend --> BDocker
Frontend --> FMain
Frontend --> FApp
Frontend --> FShell
Frontend --> FAuthLayout
Frontend --> FLP
Frontend --> FRP
Frontend --> FScan
Frontend --> FDevice
Frontend --> FHelmData
Frontend --> FHelmResume
Frontend --> FDevicePanels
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
- [frontend/src/components/AppShell.jsx:1-351](file://frontend/src/components/AppShell.jsx#L1-L351)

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

## Modernized Shell Architecture
The application features a modernized shell-based UI architecture with responsive design, providing a cohesive navigation experience across all operational modes.

### Shell Navigation System
The AppShell component serves as the main application container, providing responsive sidebar navigation that adapts to different screen sizes:

- **Responsive Sidebar**: Collapsible navigation that transforms into a drawer on mobile devices (≤960px breakpoint)
- **Route-Aware Navigation**: Dynamic active state highlighting based on current route path
- **User Identity Display**: Shows user initials, name, and email in the sidebar footer
- **Session Management**: Integrated logout functionality with session clearing
- **Animated Transitions**: Smooth page transitions using AnimatePresence and motion animations

### Mode-Specific Navigation
The navigation system supports seven distinct operational modes, each with dedicated pages and workflows:

| Route | Label | Description | Icon |
|-------|-------|-------------|------|
| `/dashboard` | Ringkasan | Production KPIs and daily trends | LayoutDashboard |
| `/pindai/registrasi` | Registrasi | Single tag registration with color/variant selection | ScanLine |
| `/pindai/finish-good` | Finish good | Multi-scan finish good recording | PackageCheck |
| `/pindai/muat` | Muat | Multi-scan loading/exiting recording | Truck |
| `/data-helm` | Data helm | Helm list, filtering, and scan logs | Boxes |
| `/master` | Master data | Color and variant management | ListTree |
| `/device` | Daftar device | UHF gateway status, unique tags, and read statistics | Radio |

### Responsive Design Features
- **Mobile-First Approach**: Touch-friendly navigation with drawer menu on small screens
- **Keyboard Accessibility**: Escape key closes drawer, proper ARIA labels throughout
- **State Persistence**: Navigation collapse state saved to localStorage
- **Viewport Detection**: Automatic adaptation based on screen size changes

```mermaid
flowchart TD
Start(["Application Load"]) --> CheckSession{"User Session?"}
CheckSession --> |No| Redirect["Redirect to Login"]
CheckSession --> |Yes| InitShell["Initialize AppShell"]
InitShell --> DetectViewport{"Screen Width ≤ 960px?"}
DetectViewport --> |Yes| MobileNav["Mobile Drawer Navigation"]
DetectViewport --> |No| DesktopNav["Desktop Sidebar Navigation"]
MobileNav --> UserAction["User Navigation Action"]
DesktopNav --> UserAction
UserAction --> RouteChange["Route Change"]
RouteChange --> UpdateActive["Update Active State"]
UpdateActive --> RenderContent["Render Page Content"]
RenderContent --> MonitorStatus{"On Device Page?"}
MonitorStatus --> |Yes| ShowStatus["Show MQTT Status Indicators"]
MonitorStatus --> |No| HideStatus["Hide Status Indicators"]
ShowStatus --> Ready["Ready for Interaction"]
HideStatus --> Ready
```

**Diagram sources**
- [frontend/src/components/AppShell.jsx:86-351](file://frontend/src/components/AppShell.jsx#L86-L351)

**Section sources**
- [frontend/src/components/AppShell.jsx:1-351](file://frontend/src/components/AppShell.jsx#L1-L351)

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
A modern single-page application with authentication, RFID monitoring, and helmet tracking featuring the new shell-based architecture:

- **Shell Navigation**: Responsive sidebar navigation with mode-specific workflows
- **Authentication Pages**: Login and registration forms with client-side validation
- **Protected Dashboard**: Route protection based on authentication status
- **Real-time Monitoring**: Live RFID device status, statistics, and scan results via SSE
- **Helmet Management**: Complete CRUD operations for helmet inventory tracking
- **Mode-Specific Pages**: Dedicated pages for registration, finish good, and loading operations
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

## Mode-Separated Scan Workflows
The application implements distinct scan workflows for each operational mode, providing specialized interfaces and processing logic for registration, finish good, and loading operations.

### Registration Mode (`/pindai/registrasi`)
Single-scan workflow for registering new EPC tags with color and variant selection:

- **Single Scan Operation**: One click scans one tag, then prompts for product details
- **Pending EPC Management**: Stores EPC temporarily until color/variant selection is complete
- **Form Integration**: Seamlessly integrates with HelmRegisterForm for product specification
- **Validation**: Ensures new tags are not already registered in the system

### Finish Good Mode (`/pindai/finish-good`)
Multi-scan workflow for marking helmets as completed after quality control:

- **Multi-Scan Operation**: Continuous scanning until manually stopped
- **Status Transition**: Moves helmets from `terdaftar` to `finish_good` status
- **Timestamp Recording**: Records finish good timestamp for production tracking
- **Duplicate Prevention**: Ignores already finished goods to prevent double counting

### Loading Mode (`/pindai/muat`)
Multi-scan workflow for recording helmets leaving the facility:

- **Multi-Scan Operation**: Continuous scanning for batch loading operations
- **Status Transition**: Moves helmets from `finish_good` to `keluar` status
- **Exit Timestamp**: Records departure time for logistics tracking
- **Conditional Processing**: Only processes helmets that have been marked as finish good

### Mode Processing Rules
Each mode enforces strict business rules to ensure data integrity:

| Mode | New Tag | `terdaftar` | `finish_good` | `keluar` |
|------|---------|-------------|---------------|----------|
| Registrasi | Accept → Form | Reject | Reject | Reject |
| Finish good | Reject | → `finish_good` + timestamp | Ignore | Reject |
| Muat | Reject | Reject | → `keluar` + timestamp | Ignore |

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
- [frontend/src/pages/ScanPage.jsx:1-100](file://frontend/src/pages/ScanPage.jsx#L1-L100)

## Dedicated Device Management Interface
The application provides a comprehensive device management interface exclusively accessible through the `/device` route, offering detailed technical information and control capabilities for RFID gateways.

### Device Status Monitoring
The DevicePage component consolidates all device-related information and controls:

- **Real-time Status**: Live online/offline indicators with connection quality metrics
- **Technical Details**: ESP32 device ID, WiFi status, counter values, and broker connectivity
- **Last Read Information**: Most recent RFID tag with RSSI signal strength and packet count
- **Control Interface**: Remote device control with command confirmation dialogs

### Statistical Analytics
Comprehensive statistics display for RFID operations:

- **Total Packets**: Cumulative RFID read attempts
- **Unique Tags**: Distinct EPC codes detected
- **Duplicate Detection**: Count of repeated tag reads within deduplication window
- **Signal Quality**: Average RSSI values for antenna optimization
- **Activity Feed**: Recent scan activities with timestamps and results

### Manual Control Operations
Direct control over RFID scanner operations:

- **Scan Control**: Start/stop single or multi-scan operations remotely
- **Statistics Reset**: Clear in-memory statistics with confirmation dialog
- **Command Queue**: Sequential command execution with acknowledgment
- **Status Feedback**: Real-time command execution status

### Technical Information Panels
Detailed ESP32 device information organized in collapsible sections:

- **Basic Info**: Device identifier, record mode, last seen timestamp
- **Network Status**: WiFi connectivity, MQTT broker connection, port information
- **Operational Metrics**: Packet counters, scan sequences, device health indicators
- **Recent Activity**: Last RFID read with signal strength and timing information

```mermaid
flowchart TD
DevicePage["Device Page"] --> StatusPanel["Device Status Panel"]
DevicePage --> StatsPanel["Statistics Panel"]
DevicePage --> ControlPanel["Control Panel"]
DevicePage --> TechInfo["Technical Info Panel"]
StatusPanel --> OnlineIndicator["Online/Offline Indicator"]
StatusPanel --> SignalStrength["RSSI Signal Strength"]
StatsPanel --> TotalPackets["Total Packet Count"]
StatsPanel --> UniqueTags["Unique Tag Count"]
StatsPanel --> DuplicateCount["Duplicate Detection"]
ControlPanel --> ScanControl["Scan Start/Stop"]
ControlPanel --> ResetStats["Reset Statistics"]
TechInfo --> DeviceDetails["Device ID & Network"]
TechInfo --> OperationalMetrics["Counter & Status"]
TechInfo --> RecentActivity["Last Read Activity"]
```

**Diagram sources**
- [frontend/src/pages/DevicePage.jsx:1-46](file://frontend/src/pages/DevicePage.jsx#L1-L46)
- [frontend/src/components/DevicePanels.jsx:1-82](file://frontend/src/components/DevicePanels.jsx#L1-L82)

**Section sources**
- [frontend/src/pages/DevicePage.jsx:1-46](file://frontend/src/pages/DevicePage.jsx#L1-L46)
- [frontend/src/components/DevicePanels.jsx:1-82](file://frontend/src/components/DevicePanels.jsx#L1-L82)

## Comprehensive Helmet Production Tracking
The application provides extensive helmet production tracking capabilities with per-product analytics, trend analysis, and comprehensive logging for production monitoring.

### Per-Product Resume Analytics
The HelmResumeTab component offers detailed per-product production analytics:

- **Product Grouping**: Aggregates data by color and variant combinations
- **Status Breakdown**: Shows counts for registered, finish good, and exited helmets per product
- **Composition Bars**: Visual representation of production flow distribution
- **Filtering & Search**: Search by product name and filter by status presence
- **Column Customization**: Toggle visibility of total, status counts, and composition columns

### Production Summary Dashboard
The HelmDataTab component provides comprehensive production overview:

- **Daily Statistics**: Today's finish good and exit counts alongside total inventory
- **Inventory Management**: Full CRUD operations for helmet records
- **Status Filtering**: Filter helmets by current production status
- **Search Functionality**: Search by EPC code for quick record lookup
- **Scan Log Integration**: View recent scan activities and their results

### Trend Analysis
Historical production trend analysis with customizable time ranges:

- **7-Day Trends**: Default weekly view of finish good and exit patterns
- **Customizable Range**: Support for 1-90 day historical analysis
- **Timezone Handling**: Local timezone-aware date calculations
- **Visual Charts**: Interactive trend charts showing production patterns

### Data Integrity and Validation
Robust data validation and business rule enforcement:

- **Conditional Updates**: Status transitions only allowed when current status matches expected state
- **Duplicate Prevention**: Prevents double-counting through conditional updates
- **Master Data Validation**: Ensures color and variant references exist before helmet creation
- **Audit Logging**: All scan activities logged with results and explanations

```mermaid
flowchart TD
HelmData["Helm Data Tab"] --> Summary["Production Summary"]
HelmData --> Inventory["Inventory Management"]
HelmData --> ScanLog["Scan Log"]
HelmResume["Helm Resume Tab"] --> ProductAnalytics["Per-Product Analytics"]
HelmResume --> CompositionBars["Composition Visualization"]
Summary --> DailyStats["Daily Statistics"]
Summary --> TrendAnalysis["Trend Analysis"]
Inventory --> CRUD["CRUD Operations"]
Inventory --> Filtering["Status Filtering"]
Inventory --> Search["EPC Search"]
ProductAnalytics --> StatusBreakdown["Status Breakdown"]
ProductAnalytics --> ProductGrouping["Product Grouping"]
```

**Diagram sources**
- [frontend/src/components/HelmDataTab.jsx:1-556](file://frontend/src/components/HelmDataTab.jsx#L1-L556)
- [frontend/src/components/HelmResumeTab.jsx:1-324](file://frontend/src/components/HelmResumeTab.jsx#L1-L324)
- [backend/routes/helm.js:77-327](file://backend/routes/helm.js#L77-L327)

**Section sources**
- [frontend/src/components/HelmDataTab.jsx:1-556](file://frontend/src/components/HelmDataTab.jsx#L1-L556)
- [frontend/src/components/HelmResumeTab.jsx:1-324](file://frontend/src/components/HelmResumeTab.jsx#L1-L324)
- [frontend/src/lib/helm.js:1-118](file://frontend/src/lib/helm.js#L1-L118)
- [backend/routes/helm.js:1-327](file://backend/routes/helm.js#L1-L327)

## Architecture Overview
The application follows a modern microservices pattern with clear service boundaries and containerized deployment, enhanced with comprehensive authentication, RFID tracking, and real-time communication, now featuring a sophisticated shell-based UI architecture:

```mermaid
graph TB
Client["Browser"] --> FE["Frontend Service<br/>Vite Dev Server:5173"]
FE --> BE["Backend Service<br/>Express API:3000"]
BE --> DB["Database Service<br/>MariaDB:3306"]
BE --> MQTT["MQTT Broker<br/>Mosquitto:1883"]
ESP32["ESP32 Devices"] --> MQTT
subgraph "Shell-Based UI Architecture"
Shell["AppShell<br/>Navigation & Layout"]
AuthPages["Auth Pages<br/>Login/Register"]
ModePages["Mode Pages<br/>Registrasi/Finish Good/Muat"]
DevicePage["Device Page<br/>Management Interface"]
DataTabs["Data Tabs<br/>Helm Data & Resume"]
end
subgraph "Authentication Flow"
TokenStorage["JWT Token<br/>localStorage"]
ProtectedRoutes["Protected Routes<br/>Shell Protected"]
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
FE --> Shell
Shell --> AuthPages
Shell --> ModePages
Shell --> DevicePage
Shell --> DataTabs
AuthPages --> ProtectedRoutes
ProtectedRoutes --> TokenStorage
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
- **Shell Navigation**: Client-side routing with protected route guards

**Diagram sources**
- [frontend/vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)
- [backend/config/database.js:4-26](file://backend/config/database.js#L4-L26)
- [backend/lib/mqttBridge.js:18-85](file://backend/lib/mqttBridge.js#L18-L85)
- [backend/routes/rfid.js:18-70](file://backend/routes/rfid.js#L18-L70)
- [frontend/src/components/AppShell.jsx:86-351](file://frontend/src/components/AppShell.jsx#L86-L351)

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
RegisterRoutes --> HelmRoutes["Helm Routes (/api/helm)"]
AuthRoutes --> StartListening["Listen on Port"]
UserRoutes --> StartListening
RfidRoutes --> StartListening
HelmRoutes --> StartListening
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

### Frontend: React Application with Shell Architecture, Authentication, Real-time Monitoring & Helmet Management
Responsibilities:
- Mount React application into DOM
- Provide development-time API proxying
- Handle authentication state and protected routing
- Manage user registration and login workflows
- Connect to SSE streams for real-time RFID updates
- Display live device status and scan statistics
- Implement helmet registration and management interfaces
- Provide responsive shell navigation with mode-specific workflows
- Optimize build process for production deployment

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant App as "React App"
participant Shell as "AppShell"
participant Auth as "Auth Pages"
participant ModePages as "Mode Pages"
participant DevicePage as "Device Page"
participant SSE as "SSE Stream"
participant Proxy as "API Proxy"
participant Backend as "Express API"
Browser->>Vite : Request index.html
Vite-->>Browser : Serve HTML + JS bundle
Browser->>App : Initialize React app
App->>Shell : Initialize shell navigation
Shell->>Auth : Render login/register pages
Auth->>Proxy : POST /api/auth/login
Proxy->>Backend : Forward to localhost : 3000
Backend-->>Proxy : JWT token + user info
Proxy-->>Auth : Auth response
Auth-->>Shell : Update auth state
Shell->>ModePages : Navigate to scan pages
Shell->>DevicePage : Navigate to device management
Shell->>SSE : Connect to /api/rfid/events
SSE->>Backend : Establish SSE connection
Backend-->>SSE : Real-time RFID updates
SSE-->>Shell : Push snapshot updates
Shell->>Proxy : GET /api/users
Proxy->>Backend : Forward to localhost : 3000
Backend-->>Proxy : User data
Proxy-->>Shell : User data
Shell-->>Browser : Render shell UI with live data
```

**Diagram sources**
- [frontend/src/main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [frontend/src/App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [frontend/src/components/AppShell.jsx:86-351](file://frontend/src/components/AppShell.jsx#L86-L351)
- [frontend/src/pages/LoginPage.jsx:18-43](file://frontend/src/pages/LoginPage.jsx#L18-L43)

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
- **motion**: Animation library for smooth transitions
- **lucide-react**: Icon library for consistent visual design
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
MO["motion"]
LR["lucide-react"]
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
Shell["AppShell.jsx"] --> MO
Shell --> LR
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

### Shell Navigation Issues
- **Route Protection**: Verify JWT token validity for protected routes
- **Responsive Design**: Check viewport breakpoints for mobile/desktop layouts
- **Drawer Menu**: Ensure proper keyboard navigation and escape key handling
- **State Persistence**: Verify localStorage access for navigation preferences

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
This transformed application represents a significant evolution from a simple starter template to a comprehensive RFID-based helmet tracking system with full authentication capabilities, real-time monitoring, and a modernized shell-based UI architecture. The addition of MQTT messaging, bcrypt password security, SSE streaming, a complete user workflow from registration through dashboard access, and responsive navigation demonstrates modern full-stack development practices.

The system maintains the original benefits of containerized microservices architecture while adding enterprise-grade security features, real-time device communication, comprehensive helmet tracking capabilities, and a sophisticated shell-based interface with mode-separated workflows. The separation of concerns between frontend, backend, database, and MQTT services enables independent scaling, testing, and deployment while maintaining development simplicity through Docker Compose orchestration.

The integration of MariaDB with Sequelize ORM and Umzug migrations provides a robust foundation for data-driven applications, while the MQTT bridge enables real-time communication with ESP32 devices. The containerized approach ensures consistency across development, staging, and production environments. Beginners benefit from the clear separation of concerns and comprehensive documentation, while experienced developers gain a production-ready template that can be extended with additional services, advanced authentication methods, caching layers, and monitoring tools.

The architecture supports modern development practices including continuous integration, automated testing, and blue-green deployments, making it suitable for both learning purposes and production applications. The RFID helmet tracking features provide practical business value while demonstrating real-world application patterns for IoT device communication, real-time monitoring, inventory management workflows, and comprehensive production analytics with per-product resume tracking.