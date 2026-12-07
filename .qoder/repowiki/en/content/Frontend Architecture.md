# Frontend Architecture

<cite>
**Referenced Files in This Document**
- [App.jsx](file://frontend/src/App.jsx)
- [main.jsx](file://frontend/src/main.jsx)
- [LoginPage.jsx](file://frontend/src/pages/LoginPage.jsx)
- [RegisterPage.jsx](file://frontend/src/pages/RegisterPage.jsx)
- [DashboardPage.jsx](file://frontend/src/pages/DashboardPage.jsx)
- [OverviewTab.jsx](file://frontend/src/components/OverviewTab.jsx)
- [TrendChart.jsx](file://frontend/src/components/TrendChart.jsx)
- [HelmDataTab.jsx](file://frontend/src/components/HelmDataTab.jsx)
- [HelmRegisterForm.jsx](file://frontend/src/components/HelmRegisterForm.jsx)
- [MasterDataPanel.jsx](file://frontend/src/components/MasterDataPanel.jsx)
- [DevicePanels.jsx](file://frontend/src/components/DevicePanels.jsx)
- [MonitorStats.jsx](file://frontend/src/components/MonitorStats.jsx)
- [RecordModePanel.jsx](file://frontend/src/components/RecordModePanel.jsx)
- [api.js](file://frontend/src/lib/api.js)
- [helm.js](file://frontend/src/lib/helm.js)
- [rfid.js](file://frontend/src/lib/rfid.js)
- [session.js](file://frontend/src/lib/session.js)
- [App.css](file://frontend/src/App.css)
- [index.css](file://frontend/src/index.css)
- [vite.config.js](file://frontend/vite.config.js)
- [package.json](file://frontend/package.json)
</cite>

## Update Summary
**Changes Made**
- Added new OverviewTab component with comprehensive KPI display, trend charts, and real-time monitoring
- Implemented TrendChart component with interactive SVG-based bar charts and responsive tooltips
- Redesigned DashboardPage with complete app shell pattern including sidebar navigation and topbar
- Enhanced design system with extensive CSS custom properties for consistent theming
- Updated dashboard layout with modern grid-based responsive design patterns
- Integrated comprehensive status indicators and real-time connection feedback

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Authentication System](#authentication-system)
7. [Real-time Data Management](#real-time-data-management)
8. [API Integration](#api-integration)
9. [Styling Approach](#styling-approach)
10. [Vite Configuration](#vite-configuration)
11. [Dependency Analysis](#dependency-analysis)
12. [Performance Considerations](#performance-considerations)
13. [Troubleshooting Guide](#troubleshooting-guide)
14. [Conclusion](#conclusion)

## Introduction
This document describes the complete React frontend built with Vite, featuring a sophisticated multi-page application architecture with JWT authentication, real-time RFID monitoring, and production tracking capabilities. The application includes login/register pages, a comprehensive dashboard with tabbed navigation for scanning, data management, and master data operations, real-time MQTT connectivity feedback, and robust state management patterns. It maintains enhanced Docker support and development environment setup while providing a full-featured industrial user experience with modern design principles and responsive layouts.

## Project Structure
The frontend is now a comprehensive React application organized into logical modules with clear separation of concerns:
- Entry point wraps the application with BrowserRouter for client-side routing
- Root component manages route definitions and navigation
- Pages directory contains main application screens (Login, Register, Dashboard)
- Components directory houses specialized panel components for RFID operations
- Lib directory provides utility functions for API calls, session management, and data formatting
- CSS files maintain responsive design with modern styling approaches and comprehensive design system

```mermaid
graph TB
A["frontend/src/main.jsx"] --> B["BrowserRouter Provider"]
B --> C["frontend/src/App.jsx"]
C --> D["Route: / -> LoginPage"]
C --> E["Route: /helper -> RegisterPage"]
C --> F["Route: /dashboard -> DashboardPage"]
F --> G["Sidebar Navigation"]
F --> H["Topbar Status"]
F --> I["OverviewTab"]
F --> J["RecordModePanel"]
F --> K["HelmRegisterForm"]
F --> L["DevicePanels"]
F --> M["HelmDataTab"]
F --> N["MasterDataPanel"]
I --> O["TrendChart"]
G --> P["Navigation Items"]
H --> Q["Status Indicators"]
O --> R["SVG Chart"]
```

**Diagram sources**
- [main.jsx:1-14](file://frontend/src/main.jsx#L1-L14)
- [App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [DashboardPage.jsx:1-394](file://frontend/src/pages/DashboardPage.jsx#L1-L394)
- [OverviewTab.jsx:1-258](file://frontend/src/components/OverviewTab.jsx#L1-L258)
- [TrendChart.jsx:1-218](file://frontend/src/components/TrendChart.jsx#L1-L218)

**Section sources**
- [main.jsx:1-14](file://frontend/src/main.jsx#L1-L14)
- [App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)

## Core Components
The application consists of several key components working together with real-time capabilities:

### Application Router (App.jsx)
- Manages client-side routing using react-router-dom
- Defines three main routes: login, register, and dashboard
- Provides fallback navigation for undefined routes
- Imports and configures page components

### Authentication Pages
- **LoginPage**: Handles user authentication with form validation and JWT session creation
- **RegisterPage**: Manages new user registration with password confirmation and validation

### Dashboard System
- **DashboardPage**: Main application hub with app shell pattern, sidebar navigation, and real-time MQTT connectivity
- **OverviewTab**: Comprehensive dashboard overview with KPI cards, trend charts, and live status monitoring
- **TrendChart**: Interactive SVG-based bar chart with hover tooltips and responsive design
- **RecordModePanel**: Production mode selection with real-time scan results display
- **HelmRegisterForm**: Helmet registration form with master data integration
- **DevicePanels**: Real-time device status monitoring and control interface
- **HelmDataTab**: Comprehensive helmet data management with filtering and search
- **MasterDataPanel**: CRUD operations for color and variant master data

**Updated** Added new OverviewTab and TrendChart components that provide comprehensive dashboard functionality with KPI metrics, trend visualization, and real-time monitoring capabilities.

**Section sources**
- [App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [DashboardPage.jsx:1-394](file://frontend/src/pages/DashboardPage.jsx#L1-L394)
- [OverviewTab.jsx:1-258](file://frontend/src/components/OverviewTab.jsx#L1-L258)
- [TrendChart.jsx:1-218](file://frontend/src/components/TrendChart.jsx#L1-L218)
- [RecordModePanel.jsx:1-72](file://frontend/src/components/RecordModePanel.jsx#L1-L72)
- [HelmRegisterForm.jsx:1-124](file://frontend/src/components/HelmRegisterForm.jsx#L1-L124)
- [DevicePanels.jsx:1-55](file://frontend/src/components/DevicePanels.jsx#L1-L55)
- [HelmDataTab.jsx:1-217](file://frontend/src/components/HelmDataTab.jsx#L1-217)
- [MasterDataPanel.jsx:1-166](file://frontend/src/components/MasterDataPanel.jsx#L1-166)

## Architecture Overview
The frontend follows a modern React architecture with client-side routing, real-time data streaming, and component-based organization:

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Router as "react-router-dom"
participant App as "App.jsx"
participant Page as "DashboardPage"
participant Session as "Session Manager"
participant MQTT as "EventSource Stream"
participant API as "Backend API"
Browser->>Router : Initialize BrowserRouter
Router->>App : Render App component
App->>Router : Define Routes (/login, /register, /dashboard)
Router->>Page : Navigate to appropriate page
Page->>Session : Check/read JWT session
Session->>LocalStorage : Get/set auth_session
Page->>MQTT : Connect EventSource stream
MQTT->>API : Real-time data updates
Page->>API : HTTP requests for CRUD operations
Page-->>Browser : Render updated UI with real-time data
```

**Diagram sources**
- [main.jsx:1-14](file://frontend/src/main.jsx#L1-L14)
- [App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [DashboardPage.jsx:92-144](file://frontend/src/pages/DashboardPage.jsx#L92-L144)
- [rfid.js:22-38](file://frontend/src/lib/rfid.js#L22-L38)

The architecture emphasizes:
- Client-side routing for seamless navigation
- Real-time MQTT connectivity via EventSource
- JWT authentication with secure token management
- Separation of concerns between pages and components
- Robust error handling and loading states
- Responsive design patterns with mobile-first approach

## Detailed Component Analysis

### Login Page Component
Responsibilities:
- User authentication form with email and password fields
- JWT session creation and navigation to dashboard
- Error handling and loading states
- Redirect authenticated users to dashboard

State model:
- email: string (user input)
- password: string (user input)
- status: 'idle' | 'loading' | 'error'
- error: string (error message)

Authentication flow:
- Form submission triggers API call to `/api/auth/login`
- Success saves JWT token and navigates to dashboard
- Failure displays error message and sets error status

**Section sources**
- [LoginPage.jsx](file://frontend/src/pages/LoginPage.jsx)

### Register Page Component
Responsibilities:
- New user registration form with validation
- Password confirmation checking
- API integration for user creation
- Success state management and navigation

Form validation:
- Password match validation
- Required field validation
- Email format validation
- Minimum password length enforcement

**Section sources**
- [RegisterPage.jsx](file://frontend/src/pages/RegisterPage.jsx)

### Dashboard Component
Responsibilities:
- App shell pattern with sidebar navigation and topbar
- Tabbed navigation between overview, scan, data, and master features
- Real-time MQTT event handling and snapshot management
- User session management and logout functionality
- Protected route access control with JWT validation

Tab system:
- Ringkasan (Overview) - KPI production metrics and daily trends
- Pemindaian (Scanning) - RFID scanning and recording modes
- Data helm (Helmet data) - Production tracking and management
- Master data - Color and variant configuration

**Updated** Completely redesigned with app shell pattern including responsive sidebar navigation, topbar with status indicators, and improved user experience.

**Section sources**
- [DashboardPage.jsx:1-394](file://frontend/src/pages/DashboardPage.jsx#L1-L394)

### Overview Tab Component
Responsibilities:
- KPI metrics display with production statistics
- Daily trend visualization with interactive charts
- Live status monitoring with real-time updates
- Recent activity feed with scan logs

Features:
- Five key performance indicators (KPIs) with icons and hints
- Interactive 7-day and 30-day trend charts
- Real-time device status and connection indicators
- Last scan information with helmet details
- Recent activity table with filtering options

**New** Added comprehensive overview functionality that provides production insights through visual metrics and trend analysis.

**Section sources**
- [OverviewTab.jsx:1-258](file://frontend/src/components/OverviewTab.jsx#L1-L258)

### Trend Chart Component
Responsibilities:
- Interactive SVG-based bar chart visualization
- Hover tooltips with detailed data information
- Responsive design with dynamic sizing
- Legend with total calculations

Features:
- Custom SVG path rendering for rounded bars
- Automatic axis scaling and tick generation
- Mouse interaction for data exploration
- Accessible data table for screen readers

**New** Implemented custom chart component that provides production trend visualization without external chart libraries.

**Section sources**
- [TrendChart.jsx:1-218](file://frontend/src/components/TrendChart.jsx#L1-L218)

### Recording Mode Panel
Responsibilities:
- Production mode selection (registration, finish good, loading)
- Real-time scan result display with status indicators
- Last scan information with helmet details
- Mode-specific hints and instructions

Features:
- Dynamic mode switching with visual feedback
- Real-time scan result processing
- Helmet information display when available
- Accessible tab button implementation

**Section sources**
- [RecordModePanel.jsx:1-72](file://frontend/src/components/RecordModePanel.jsx#L1-L72)

### Helmet Registration Form
Responsibilities:
- Helmet registration with pending EPC from RFID scan
- Master data integration for color and variant selection
- Form validation and submission handling
- Success and error state management

Form fields:
- Pending EPC (auto-filled from RFID scan)
- Color selection (dropdown from master data)
- Variant selection (dropdown from master data)

**Section sources**
- [HelmRegisterForm.jsx:1-124](file://frontend/src/components/HelmRegisterForm.jsx#L1-L124)

### Device Panels Component
Responsibilities:
- Real-time device status monitoring
- MQTT broker connection status display
- ESP32 device information presentation
- Control actions for single/multi scan modes

Sub-components:
- MonitorStats: Statistics and control buttons
- MonitorTables: Tag and activity tables

**Section sources**
- [DevicePanels.jsx:1-55](file://frontend/src/components/DevicePanels.jsx#L1-L55)

### Monitor Stats Component
Responsibilities:
- Online/offline status display with visual indicators
- Device mode indication (idle, single scan, multi scan)
- MQTT broker connection status
- Statistics display (total packets, reads, unique tags)
- Control actions for scan operations

Features:
- Real-time status updates from MQTT events
- Disabled state management during busy operations
- Command sequence tracking and result display

**Section sources**
- [MonitorStats.jsx:1-84](file://frontend/src/components/MonitorStats.jsx#L1-L84)

### Helmet Data Tab
Responsibilities:
- Production summary statistics display
- Helmet data table with filtering and search
- Scan log display with result badges
- Delete operations for registered helmets

Features:
- Status filtering (registered, finish good, out)
- EPC search functionality
- Real-time refresh on new scans
- Time formatting for timestamps

**Section sources**
- [HelmDataTab.jsx:1-217](file://frontend/src/components/HelmDataTab.jsx#L1-217)

### Master Data Panel
Responsibilities:
- CRUD operations for color and variant master data
- Add, edit, delete functionality
- Form validation and error handling
- Real-time data synchronization

Features:
- Inline editing capability
- Confirmation dialogs for deletions
- Loading states during operations
- Length validation for names

**Section sources**
- [MasterDataPanel.jsx:1-166](file://frontend/src/components/MasterDataPanel.jsx#L1-166)

## Authentication System
The application implements a robust JWT-based authentication system:

### Session Management (session.js)
- **readSession()**: Retrieves and parses JWT session data from localStorage
- **saveSession()**: Stores authentication token and user data
- **clearSession()**: Removes session data for logout functionality

### JWT Token Flow
1. Login success stores `{token, user}` object with JWT token
2. Protected routes check for valid session before rendering
3. Session persists across browser sessions
4. Logout clears session and redirects to login
5. API requests include token for authentication

```mermaid
flowchart TD
Start(["User Login"]) --> AuthAPI["POST /api/auth/login"]
AuthAPI --> Success{"Auth Success?"}
Success --> |Yes| SaveJWT["saveSession({token, user})"]
SaveJWT --> Navigate["Navigate to /dashboard"]
Success --> |No| ShowError["Display error message"]
Navigate --> ProtectedRoute["Access protected route"]
ProtectedRoute --> CheckJWT["readSession()"]
CheckJWT --> Valid{"Valid JWT session?"}
Valid --> |Yes| AllowAccess["Allow access"]
Valid --> |No| Redirect["Redirect to /"]
```

**Diagram sources**
- [LoginPage.jsx](file://frontend/src/pages/LoginPage.jsx)
- [session.js:1-20](file://frontend/src/lib/session.js#L1-L20)
- [DashboardPage.jsx:92-144](file://frontend/src/pages/DashboardPage.jsx#L92-L144)

**Section sources**
- [session.js:1-20](file://frontend/src/lib/session.js#L1-L20)
- [DashboardPage.jsx:92-144](file://frontend/src/pages/DashboardPage.jsx#L92-L144)

## Real-time Data Management
The application uses EventSource for real-time MQTT data streaming:

### MQTT Event Handling (rfid.js)
- **connectRfidEvents()**: Establishes EventSource connection for real-time updates
- **fetchSnapshot()**: Gets current device state via HTTP
- **sendControl()**: Sends control commands to device
- **setRecordMode()**: Updates recording mode
- **resetStats()**: Resets RFID statistics

### Real-time Features
- Automatic reconnection on errors
- Query parameter token passing for authentication
- Graceful error handling for malformed frames
- Cleanup function for proper resource disposal

```mermaid
sequenceDiagram
participant Dashboard as "DashboardPage"
participant EventSource as "EventSource"
participant Backend as "Backend Server"
Dashboard->>EventSource : connectRfidEvents()
EventSource->>Backend : GET /api/rfid/events?token=...
Backend-->>EventSource : Real-time JSON updates
EventSource-->>Dashboard : onSnapshot(data)
Dashboard->>Dashboard : setSnapshot(data)
Note over Dashboard : UI updates automatically
```

**Diagram sources**
- [rfid.js:22-38](file://frontend/src/lib/rfid.js#L22-L38)
- [DashboardPage.jsx:130-138](file://frontend/src/pages/DashboardPage.jsx#L130-L138)

**Section sources**
- [rfid.js:1-39](file://frontend/src/lib/rfid.js#L1-L39)
- [DashboardPage.jsx:130-138](file://frontend/src/pages/DashboardPage.jsx#L130-L138)

## API Integration
The application uses centralized API utilities for consistent request handling:

### API Utilities (api.js)
- **apiRequest()**: Centralized fetch wrapper with error handling
- **getToken()**: Retrieves JWT token from session

### API Endpoints
- **Authentication**: `/api/auth/login`, `/api/auth/register`
- **RFID Operations**: `/api/rfid/data`, `/api/rfid/control`, `/api/rfid/mode`, `/api/rfid/reset`
- **Helmet Management**: `/helm`, `/helm/summary`, `/helm/trend`, `/helm/{id}`
- **Scan Logs**: `/scan-log`
- **Master Data**: `/{kind}`, `/{kind}/{id}`

### Error Handling Patterns
- Consistent error message display
- Loading state management
- Network error recovery
- Validation error feedback

**Updated** Added new endpoints for summary statistics (`/helm/summary`) and trend data (`/helm/trend`) to support the new OverviewTab component.

**Section sources**
- [api.js](file://frontend/src/lib/api.js)
- [helm.js:1-110](file://frontend/src/lib/helm.js#L1-L110)
- [rfid.js:1-39](file://frontend/src/lib/rfid.js#L1-L39)

## Styling Approach
The application uses a comprehensive CSS approach with modern techniques and extensive design system:

### Global Styles (index.css)
- **CSS Custom Properties**: Complete design token system with colors, spacing, typography, and motion
- **Color System**: Semantic color tokens for primary, secondary, surface, and status colors
- **Typography**: Font families and sizes with consistent hierarchy
- **Spacing Scale**: Systematic spacing units from xs to section
- **Motion Design**: Consistent timing functions and transitions
- **Z-index Scale**: Layered positioning system for overlays and modals

### Component Styles (App.css)
- **App Shell Pattern**: Grid-based layout with sticky sidebar and topbar
- **Layout System**: Flexbox and Grid for responsive layouts
- **Typography**: Fluid typography using clamp() for scalable fonts
- **Component Patterns**: Reusable button, form, card, badge, and panel components
- **Responsive Design**: Media queries for mobile adaptation with drawer navigation
- **Accessibility**: Focus states, reduced motion support, and semantic HTML
- **Design Tokens**: Consistent usage of CSS custom properties throughout

### Design Principles
- **Mobile-First**: Base styles designed for small screens
- **Fluid Layouts**: Use of clamp(), min(), and auto-fit grids
- **Consistent Spacing**: Systematic spacing scale throughout
- **Visual Hierarchy**: Clear distinction between primary and secondary elements
- **Interactive Feedback**: Hover states, focus indicators, and loading states
- **Theme Support**: Light theme with comprehensive color palette

**Updated** Completely redesigned styling system with comprehensive CSS custom properties, app shell pattern, and responsive design principles.

**Section sources**
- [index.css:1-97](file://frontend/src/index.css#L1-L97)
- [App.css:1-1869](file://frontend/src/App.css#L1-L1869)

## Vite Configuration
The Vite configuration maintains enhanced Docker support while supporting the new multi-page architecture:

### Development Server
- Host binding enabled for network access
- Port 5173 with strict port enforcement
- Environment-based API proxy configuration
- Docker-compatible file watching with polling option

### Proxy Configuration
- `/api` requests proxied to configurable backend target
- Default target: `http://localhost:3000`
- Docker target: `http://backend:3000`
- Controlled by `VITE_API_PROXY_TARGET` environment variable

### Build Configuration
- React plugin for JSX support and Fast Refresh
- Production build optimization
- Preview server for testing builds

```mermaid
graph LR
Client["Browser"] --> Vite["Vite Dev Server:5173"]
Vite --> Proxy["API Proxy '/api'"]
Proxy --> Local["Local Backend:3000"]
Proxy --> Docker["Docker Backend:3000"]
Env["Environment Variables"] --> Proxy
```

**Diagram sources**
- [vite.config.js](file://frontend/vite.config.js)

**Section sources**
- [vite.config.js](file://frontend/vite.config.js)
- [package.json](file://frontend/package.json)

## Dependency Analysis
The application has evolved to include additional dependencies for routing and enhanced functionality:

### Runtime Dependencies
- **react**: Core React library (v19.3.1)
- **react-dom**: React DOM bindings (v19.3.1)
- **react-router-dom**: Client-side routing (v7.18.7)

### Development Dependencies
- **@vitejs/plugin-react**: React support for Vite (v6.3.0)
- **vite**: Build tool and development server (v8.4.0)
- **oxlint**: Code linting (v1.94.0)
- **TypeScript types**: Type definitions for React

```mermaid
graph TB
App["Application"] --> React["React Core"]
App --> ReactDOM["React DOM"]
App --> Router["react-router-dom"]
App --> Vite["Build Tooling"]
Vite --> Plugin["@vitejs/plugin-react"]
App --> Lint["oxlint"]
```

**Diagram sources**
- [package.json](file://frontend/package.json)

**Section sources**
- [package.json](file://frontend/package.json)

## Performance Considerations
The application implements several performance optimizations:

### Client-Side Routing
- Single-page application behavior without full page reloads
- Efficient navigation between pages
- Minimal re-renders through proper state management

### Real-time Data Optimization
- EventSource for efficient real-time updates
- Debounced API calls for search functionality
- Selective component re-rendering based on props changes
- Proper cleanup of event listeners and subscriptions

### State Management
- Local state for component-specific data
- Session persistence with JWT tokens
- Minimal re-renders through proper state updates
- Efficient array operations for data management

### Build Optimization
- Vite's optimized build process
- Tree shaking for unused code removal
- Asset optimization for production builds

## Troubleshooting Guide
Common issues and resolutions for the enhanced application:

### Authentication Issues
- **JWT not persisting**: Check localStorage permissions and browser settings
- **Auto-redirect loops**: Validate session checking logic in protected routes
- **Token expiration**: Implement token refresh mechanism
- **CORS errors**: Verify backend CORS configuration

### Real-time Connection Problems
- **EventSource not connecting**: Check network connectivity and backend availability
- **Stream disconnects**: Verify automatic reconnection logic
- **Token authentication failures**: Ensure token is properly passed in query parameters
- **Memory leaks**: Verify proper cleanup of EventSource connections

### API Integration Issues
- **Network errors**: Check API proxy configuration and backend availability
- **CORS policies**: Configure proper CORS headers on backend
- **Rate limiting**: Implement retry logic for failed requests
- **Data parsing errors**: Add proper error handling for malformed responses

### Development Environment
- **Hot reload not working**: Verify Vite configuration and file watching settings
- **API proxy failing**: Check VITE_API_PROXY_TARGET environment variable
- **Port conflicts**: Ensure ports 5173 (frontend) and 3000 (backend) are available
- **MQTT connection issues**: Verify MQTT broker configuration and network access

### Mobile Responsiveness
- **Layout issues on mobile**: Test with device emulation and adjust media queries
- **Touch interaction problems**: Ensure proper touch event handling
- **Font scaling issues**: Verify fluid typography calculations

**Updated** Added troubleshooting guidance for new app shell pattern and responsive design issues.

**Section sources**
- [App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [DashboardPage.jsx:1-394](file://frontend/src/pages/DashboardPage.jsx#L1-L394)
- [rfid.js:1-39](file://frontend/src/lib/rfid.js#L1-L39)
- [vite.config.js](file://frontend/vite.config.js)

## Conclusion
The frontend has been completely transformed from a simple hello-world interface into a sophisticated industrial-grade React application. The new architecture provides comprehensive RFID monitoring capabilities with real-time MQTT connectivity, JWT authentication, production tracking, and master data management. The addition of the OverviewTab and TrendChart components delivers powerful production insights through visual metrics and trend analysis. The redesigned dashboard with app shell pattern provides an intuitive user interface with responsive sidebar navigation and comprehensive status indicators. The application maintains excellent developer experience through Vite's hot reloading and Docker support while delivering a polished user interface with responsive design, accessibility features, and a comprehensive design system built on CSS custom properties. The modular component structure, robust real-time data handling, and efficient API integration create a solid foundation for future enhancements and scalability in industrial environments.