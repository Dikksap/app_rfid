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
- [frontend/src/components/RegistrasiBarangPanel.jsx](file://frontend/src/components/RegistrasiBarangPanel.jsx)
- [frontend/src/components/ScanBarangPanel.jsx](file://frontend/src/components/ScanBarangPanel.jsx)
</cite>

## Update Summary
**Changes Made**
- Updated Introduction to reflect transformation from simple starter template to full-featured inventory management system
- Enhanced Project Structure section to include authentication and user management components
- Added new Authentication & Security Architecture section covering JWT implementation
- Updated Core Components to include user registration, login, and dashboard functionality
- Revised Architecture Overview to show complete user workflow from registration through dashboard access
- Added Inventory Management Features section documenting the barang (item) management system
- Updated Dependency Analysis to include authentication-related packages
- Enhanced Troubleshooting Guide with authentication-specific issues

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Containerized Microservices Architecture](#containerized-microservices-architecture)
4. [Authentication & Security Architecture](#authentication--security-architecture)
5. [Core Components](#core-components)
6. [Inventory Management Features](#inventory-management-features)
7. [Architecture Overview](#architecture-overview)
8. [Database Integration](#database-integration)
9. [Detailed Component Analysis](#detailed-component-analysis)
10. [Dependency Analysis](#dependency-analysis)
11. [Performance Considerations](#performance-considerations)
12. [Troubleshooting Guide](#troubleshooting-guide)
13. [Conclusion](#conclusion)

## Introduction
This project has evolved from a simple Express + React starter template into a comprehensive inventory management system featuring complete user authentication, JWT security, and a full user workflow from registration through dashboard access. The application now provides a production-ready foundation for managing inventory items with barcode scanning capabilities while maintaining the containerized microservices architecture that combines an Express backend with a React frontend built using Vite.

The enhanced stack includes Node.js, Express, React, Vite, MariaDB, Docker Compose, JWT authentication, bcrypt password hashing, and comprehensive user session management. The system demonstrates contemporary development patterns with clear separation of concerns, including database integration with MariaDB through Sequelize ORM, automated migrations using Umzug, and secure user authentication workflows.

**Section sources**
- [README.md:1-131](file://README.md#L1-L131)
- [docker-compose.yml:1-68](file://docker-compose.yml#L1-L68)

## Project Structure
The workspace follows a modern monorepo structure with clear separation between services and enhanced functionality:

- `backend/`: Contains the Express server, database configuration, migrations, models, and authentication routes
- `frontend/`: Contains the React application, Vite build tooling, authentication pages, and inventory management components
- `docker-compose.yml`: Orchestrates all services including MariaDB database
- Root-level configuration files for development workflow

```mermaid
graph TB
Root["Repository Root"] --> Backend["backend/"]
Root --> Frontend["frontend/"]
Root --> Compose["docker-compose.yml"]
subgraph "Backend Service"
BApp["app.js"]
BAuth["routes/auth.js"]
BUsers["routes/users.js"]
BConfig["config/database.js"]
BMigrations["database/migrations/"]
BModels["models/"]
BScrips["scripts/migrate.js"]
BDocker["Dockerfile"]
end
subgraph "Frontend Service"
FMain["src/main.jsx"]
FApp["src/App.jsx"]
FLP["pages/LoginPage.jsx"]
FRP["pages/RegisterPage.jsx"]
FDash["pages/DashboardPage.jsx"]
FRegPanel["components/RegistrasiBarangPanel.jsx"]
FScanPanel["components/ScanBarangPanel.jsx"]
FSess["lib/session.js"]
FDocker["Dockerfile"]
end
subgraph "Database Service"
DBMaria["MariaDB 11.4"]
DBData["Persistent Volume"]
end
Backend --> BApp
Backend --> BAuth
Backend --> BUsers
Backend --> BConfig
Backend --> BMigrations
Backend --> BModels
Backend --> BScrips
Backend --> BDocker
Frontend --> FMain
Frontend --> FApp
Frontend --> FLP
Frontend --> FRP
Frontend --> FDash
Frontend --> FRegPanel
Frontend --> FScanPanel
Frontend --> FSess
Frontend --> FDocker
Compose --> DBMaria
DBMaria --> DBData
```

**Diagram sources**
- [docker-compose.yml:3-68](file://docker-compose.yml#L3-L68)
- [backend/app.js:1-37](file://backend/app.js#L1-L37)
- [backend/routes/auth.js:1-49](file://backend/routes/auth.js#L1-L49)
- [backend/routes/users.js:1-170](file://backend/routes/users.js#L1-L170)
- [frontend/src/App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)

**Section sources**
- [README.md:10-61](file://README.md#L10-L61)
- [docker-compose.yml:1-68](file://docker-compose.yml#L1-L68)

## Containerized Microservices Architecture
The application implements a containerized microservices architecture where each service runs in its own isolated container with dedicated resources and networking.

### Services Overview
| Service | Technology | Port | Purpose |
|---------|------------|------|---------|
| `frontend` | Node 22 + Vite dev server | 5173 | React SPA with hot reloading and authentication UI |
| `backend` | Node 22 + Express | 3000 | REST API with database connectivity and JWT authentication |
| `db` | MariaDB 11.4 | 3306 (forwarded to 3309) | Relational database with persistent storage |

### Container Orchestration
Docker Compose manages service dependencies, networking, and data persistence:

- **Service Dependencies**: Frontend depends on backend, backend depends on healthy database
- **Volume Management**: Persistent storage for MariaDB data and node_modules caching
- **Health Checks**: Database health monitoring ensures proper startup sequence
- **Environment Configuration**: Centralized environment variables for consistent configuration including JWT secrets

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
BE-->>FE : JSON responses with JWT tokens
FE-->>Dev : React application with auth state
```

**Diagram sources**
- [docker-compose.yml:3-68](file://docker-compose.yml#L3-L68)

**Section sources**
- [README.md:10-37](file://README.md#L10-L37)
- [docker-compose.yml:1-68](file://docker-compose.yml#L1-L68)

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

### Backend Service (Express + MariaDB + JWT)
A production-ready Express server with comprehensive database integration and authentication:

- **API Endpoints**: Health checks, authentication endpoints, user management, and sample endpoints
- **Authentication System**: JWT-based authentication with bcrypt password hashing
- **Database Layer**: Sequelize ORM with MariaDB dialect and connection pooling
- **Migration System**: Automated schema management with Umzug
- **Container Optimization**: Alpine-based images with development mode support

### Frontend Service (React + Vite + Auth)
A modern single-page application with authentication and inventory management:

- **Authentication Pages**: Login and registration forms with client-side validation
- **Protected Dashboard**: Route protection based on authentication status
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
- [backend/app.js:1-37](file://backend/app.js#L1-L37)
- [backend/config/database.js:1-50](file://backend/config/database.js#L1-L50)
- [backend/scripts/migrate.js:1-46](file://backend/scripts/migrate.js#L1-L46)
- [frontend/package.json:1-24](file://frontend/package.json#L1-L24)

## Inventory Management Features
The application includes a comprehensive inventory management system for tracking and managing barang (items) with barcode scanning capabilities.

### Item Registration System
- **Form Validation**: Comprehensive input validation for item codes, names, categories, and stock quantities
- **Local Storage**: Temporary item storage in browser localStorage for development
- **Category Management**: Predefined categories (Elektronik, Pakaian, Makanan, Minuman, Lainnya)
- **Unit Management**: Flexible unit types (pcs, box, pack, kg, liter)

### Barcode Scanning Interface
- **Scanner Integration**: Support for hardware barcode scanners via keyboard input
- **Real-time Lookup**: Immediate matching of scanned codes against registered items
- **Status Indicators**: Visual feedback for matched vs unmatched items
- **Scan History**: Local history of recent scans with timestamps

### Data Management
- **Unique Code Enforcement**: Prevents duplicate item registrations
- **Stock Tracking**: Initial stock quantity management with validation
- **CRUD Operations**: Full create, read, update, and delete functionality for items
- **Search Capabilities**: Quick lookup by item code or name

```mermaid
flowchart TD
Start(["Item Registration"]) --> Validate["Validate Input Fields"]
Validate --> CheckDuplicate{"Check Duplicate Code?"}
CheckDuplicate --> |Yes| Error["Show Error Message"]
CheckDuplicate --> |No| SaveItem["Save Item to LocalStorage"]
SaveItem --> Success["Display Success Notice"]
Success --> ListItems["Update Items List"]
ListItems --> ScanMode["Switch to Scan Mode"]
ScanMode --> ScanInput["Barcode Scanner Input"]
ScanInput --> MatchCheck{"Code Matches Registered Item?"}
MatchCheck --> |Yes| ShowMatch["Display Item Details"]
MatchCheck --> |No| ShowUnknown["Show 'Not Registered' Status"]
ShowMatch --> AddHistory["Add to Scan History"]
ShowUnknown --> AddHistory
AddHistory --> ContinueScanning["Continue Scanning"]
```

**Diagram sources**
- [frontend/src/components/RegistrasiBarangPanel.jsx:20-60](file://frontend/src/components/RegistrasiBarangPanel.jsx#L20-L60)
- [frontend/src/components/ScanBarangPanel.jsx:9-30](file://frontend/src/components/ScanBarangPanel.jsx#L9-L30)

**Section sources**
- [frontend/src/components/RegistrasiBarangPanel.jsx:1-197](file://frontend/src/components/RegistrasiBarangPanel.jsx#L1-L197)
- [frontend/src/components/ScanBarangPanel.jsx:1-80](file://frontend/src/components/ScanBarangPanel.jsx#L1-L80)

## Architecture Overview
The application follows a modern microservices pattern with clear service boundaries and containerized deployment, enhanced with comprehensive authentication and inventory management:

```mermaid
graph TB
Client["Browser"] --> FE["Frontend Service<br/>Vite Dev Server:5173"]
FE --> BE["Backend Service<br/>Express API:3000"]
BE --> DB["Database Service<br/>MariaDB:3306"]
subgraph "Authentication Flow"
AuthPages["Auth Pages<br/>Login/Register"]
ProtectedRoutes["Protected Routes<br/>Dashboard Only"]
TokenStorage["JWT Token<br/>localStorage"]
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
BE --> DB
```

### Communication Patterns
- **Frontend-to-Backend**: HTTP REST API calls via Vite proxy in development
- **Authentication Flow**: JWT token exchange with secure session management
- **Backend-to-Database**: Sequelize ORM with connection pooling and retry logic
- **Service Discovery**: Docker Compose internal DNS for inter-service communication

**Diagram sources**
- [frontend/vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)
- [backend/config/database.js:4-26](file://backend/config/database.js#L4-L26)
- [frontend/src/App.jsx:7-16](file://frontend/src/App.jsx#L7-L16)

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

### Backend: Express Server with Authentication & Database Integration
Responsibilities:
- Initialize Express application with JSON middleware
- Configure and connect to MariaDB database
- Provide health check endpoints for monitoring
- Handle authentication and user management APIs
- Manage database migrations on startup
- Implement JWT token generation and validation

```mermaid
flowchart TD
Start(["Server Start"]) --> LoadEnv["Load Environment Variables"]
LoadEnv --> InitExpress["Initialize Express App"]
InitExpress --> SetupMiddleware["Setup JSON Middleware"]
SetupMiddleware --> ConnectDB["Connect to Database"]
ConnectDB --> RegisterRoutes["Register API Routes"]
RegisterRoutes --> AuthRoutes["Auth Routes (/api/auth)"]
RegisterRoutes --> UserRoutes["User Routes (/api/users)"]
AuthRoutes --> StartListening["Listen on Port"]
UserRoutes --> StartListening
StartListening --> Ready(["Ready to Serve Requests"])
```

**Diagram sources**
- [backend/app.js:1-37](file://backend/app.js#L1-L37)
- [backend/config/database.js:28-45](file://backend/config/database.js#L28-L45)

**Section sources**
- [backend/app.js:1-37](file://backend/app.js#L1-L37)
- [backend/package.json:1-21](file://backend/package.json#L1-L21)

### Frontend: React Application with Authentication & Inventory Management
Responsibilities:
- Mount React application into DOM
- Provide development-time API proxying
- Handle authentication state and protected routing
- Manage user registration and login workflows
- Implement inventory management interfaces
- Optimize build process for production deployment

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant App as "React App"
participant Auth as "Auth Pages"
participant Dashboard as "Dashboard"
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
Dashboard->>Proxy : GET /api/users
Proxy->>Backend : Forward to localhost : 3000
Backend-->>Proxy : User data
Proxy-->>Dashboard : User data
Dashboard-->>Browser : Render dashboard UI
```

**Diagram sources**
- [frontend/src/main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [frontend/src/App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [frontend/src/pages/LoginPage.jsx:18-43](file://frontend/src/pages/LoginPage.jsx#L18-L43)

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
The project uses modern, well-maintained dependencies optimized for both development and production environments, with enhanced authentication and security packages.

### Backend Dependencies
- **express**: Web framework for routing and middleware
- **sequelize**: ORM for database abstraction and query building
- **mariadb**: Native MariaDB driver for optimal performance
- **umzug**: Migration management system for schema versioning
- **dotenv**: Environment variable management
- **jsonwebtoken**: JWT token generation and validation
- **bcrypt**: Password hashing and comparison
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
Main["main.jsx"] --> R
Main --> RD
Router["App.jsx"] --> RR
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
- **JWT Token Validation**: Stateless authentication for improved scalability

### Scalability Considerations
- **Horizontal Scaling**: Stateless services can be easily scaled horizontally
- **Database Scaling**: MariaDB supports replication and clustering
- **Caching Strategy**: Ready for Redis or other caching layers
- **Load Balancing**: Container orchestration supports load balancing
- **Session Management**: Stateless JWT tokens enable horizontal scaling

[No sources needed since this section provides general guidance]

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

# Test authentication endpoints
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"password123"}'
```

**Section sources**
- [README.md:27-37](file://README.md#L27-L37)
- [docker-compose.yml:16-21](file://docker-compose.yml#L16-L21)

## Conclusion
This transformed application represents a significant evolution from a simple starter template to a comprehensive inventory management system with full authentication capabilities. The addition of JWT-based authentication, bcrypt password security, and a complete user workflow from registration through dashboard access demonstrates modern full-stack development practices.

The system maintains the original benefits of containerized microservices architecture while adding enterprise-grade security features and user management capabilities. The separation of concerns between frontend, backend, and database services enables independent scaling, testing, and deployment while maintaining development simplicity through Docker Compose orchestration.

The integration of MariaDB with Sequelize ORM and Umzug migrations provides a robust foundation for data-driven applications, while the containerized approach ensures consistency across development, staging, and production environments. Beginners benefit from the clear separation of concerns and comprehensive documentation, while experienced developers gain a production-ready template that can be extended with additional services, advanced authentication methods, caching layers, and monitoring tools.

The architecture supports modern development practices including continuous integration, automated testing, and blue-green deployments, making it suitable for both learning purposes and production applications. The inventory management features provide practical business value while demonstrating real-world application patterns for item tracking, barcode scanning, and data management workflows.