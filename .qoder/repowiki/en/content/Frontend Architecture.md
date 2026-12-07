# Frontend Architecture

<cite>
**Referenced Files in This Document**
- [App.jsx](file://frontend/src/App.jsx)
- [main.jsx](file://frontend/src/main.jsx)
- [AppShell.jsx](file://frontend/src/components/AppShell.jsx)
- [AuthLayout.jsx](file://frontend/src/components/AuthLayout.jsx)
- [RfidProvider.jsx](file://frontend/src/components/RfidProvider.jsx)
- [rfidContext.js](file://frontend/src/components/rfidContext.js)
- [LoginPage.jsx](file://frontend/src/pages/LoginPage.jsx)
- [RegisterPage.jsx](file://frontend/src/pages/RegisterPage.jsx)
- [OverviewPage.jsx](file://frontend/src/pages/OverviewPage.jsx)
- [DevicePage.jsx](file://frontend/src/pages/DevicePage.jsx)
- [HelmDataPage.jsx](file://frontend/src/pages/HelmDataPage.jsx)
- [MasterDataPage.jsx](file://frontend/src/pages/MasterDataPage.jsx)
- [ScanPage.jsx](file://frontend/src/pages/ScanPage.jsx)
- [ConfirmDialog.jsx](file://frontend/src/components/ui/ConfirmDialog.jsx)
- [ToastProvider.jsx](file://frontend/src/components/ui/ToastProvider.jsx)
- [PasswordField.jsx](file://frontend/src/components/ui/PasswordField.jsx)
- [EmptyState.jsx](file://frontend/src/components/ui/EmptyState.jsx)
- [api.js](file://frontend/src/lib/api.js)
- [helm.js](file://frontend/src/lib/helm.js)
- [rfid.js](file://frontend/src/lib/rfid.js)
- [session.js](file://frontend/src/lib/session.js)
- [motion.js](file://frontend/src/lib/motion.js)
- [App.css](file://frontend/src/App.css)
- [index.css](file://frontend/src/index.css)
- [vite.config.js](file://frontend/vite.config.js)
- [package.json](file://frontend/package.json)
</cite>

## Update Summary
**Changes Made**
- Implemented major frontend reorganization with new AppShell layout system and route-based navigation
- Added RfidProvider for global state management with real-time RFID data streaming
- Created dedicated scan pages for registration, finish good, and loading modes through ScanPage component
- Introduced new page components (DevicePage, HelmDataPage, MasterDataPage, OverviewPage) with specialized functionality
- Enhanced authentication system with consistent AuthLayout component across login and registration pages
- Updated routing structure to support protected routes with AppShell wrapper and motion animations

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
This document describes the complete React frontend built with Vite, featuring a sophisticated multi-page application architecture with JWT authentication, real-time RFID monitoring, and production tracking capabilities. The application now includes a comprehensive AppShell layout system with collapsible sidebar navigation, dedicated scan pages for different operational modes, global state management through RfidProvider, and enhanced authentication layouts. It maintains excellent Docker support and development environment setup while providing a full-featured industrial user experience with modern design principles, responsive layouts, and comprehensive accessibility features.

## Project Structure
The frontend is now a comprehensive React application organized into logical modules with clear separation of concerns:
- Entry point wraps the application with BrowserRouter for client-side routing
- Root component manages route definitions and navigation with motion animations
- Pages directory contains main application screens (Login, Register, Overview, Device, HelmData, MasterData, Scan)
- Components directory houses specialized panel components, UI elements, and the new RfidProvider for global state
- UI component library provides consistent design patterns (ConfirmDialog, ToastProvider, PasswordField, etc.)
- Lib directory provides utility functions for API calls, session management, RFID operations, and animation utilities
- CSS files maintain responsive design with modern styling approaches and comprehensive design system

```mermaid
graph TB
A["frontend/src/main.jsx"] --> B["BrowserRouter Provider"]
B --> C["frontend/src/App.jsx"]
C --> D["Route: / -> LoginPage (AuthLayout)"]
C --> E["Route: /helper -> RegisterPage (AuthLayout)"]
C --> F["Route: /dashboard -> OverviewPage (AppShell + RfidProvider)"]
C --> G["Route: /pindai/* -> ScanPage (mode-based)"]
C --> H["Route: /data-helm -> HelmDataPage"]
C --> I["Route: /master -> MasterDataPage"]
C --> J["Route: /device -> DevicePage"]
F --> K["Collapsible Sidebar Navigation"]
F --> L["Topbar Status"]
F --> M["Content Area with Motion"]
G --> N["Registration Mode"]
G --> O["Finish Good Mode"]
G --> P["Loading Mode"]
K --> Q["Navigation Items"]
L --> R["Status Indicators"]
```

**Diagram sources**
- [main.jsx:1-14](file://frontend/src/main.jsx#L1-L14)
- [App.jsx:1-53](file://frontend/src/App.jsx#L1-L53)
- [AppShell.jsx:1-351](file://frontend/src/components/AppShell.jsx#L1-L351)
- [ScanPage.jsx:1-100](file://frontend/src/pages/ScanPage.jsx#L1-L100)

**Section sources**
- [main.jsx:1-14](file://frontend/src/main.jsx#L1-L14)
- [App.jsx:1-53](file://frontend/src/App.jsx#L1-L53)

## Core Components
The application consists of several key components working together with real-time capabilities and enhanced UI/UX:

### Application Router (App.jsx)
- Manages client-side routing using react-router-dom with motion animations
- Defines protected routes with AppShell wrapper for authenticated users
- Provides fallback navigation for undefined routes
- Integrates ToastProvider context for global notifications
- Uses AnimatePresence for smooth page transitions
- Routes auth pages separately from app shell pages for optimal animation performance

### Authentication Layout System
- **AuthLayout**: Consistent authentication page framework with brand panel and form card
- **LoginPage**: User authentication with email/password fields and session management
- **RegisterPage**: New user registration with validation and success states

### App Shell Pattern (AppShell.jsx)
- **Collapsible Sidebar**: Responsive navigation with drawer on mobile and collapsible on desktop
- **Topbar**: Dynamic title/subtitle display with device status indicators
- **Content Area**: Tab-based content switching with motion animations
- **User Identity**: Session management with logout functionality
- **Accessibility**: Full keyboard navigation and screen reader support
- **RfidProvider Integration**: Wraps all protected routes with RFID context provider

### Global State Management (RfidProvider)
- **Centralized RFID State**: Manages snapshot data, error handling, and busy states
- **Real-time Connection**: Establishes EventSource connection for MQTT data streaming
- **Action Methods**: Provides scan, control, reset, and retry operations
- **Error Recovery**: Automatic reconnection and error state management
- **Session Persistence**: Maintains connection state across component lifecycle

### Dedicated Page Components
- **OverviewPage**: Dashboard overview with KPI metrics and trend visualization
- **DevicePage**: Technical device information with statistics and control panels
- **HelmDataPage**: Helm data management with tabbed interface for data and resume views
- **MasterDataPage**: Master data management for colors and variants
- **ScanPage**: Unified scan interface supporting registration, finish good, and loading modes

### UI Component Library
- **ConfirmDialog**: Accessible confirmation dialogs with loading states
- **ToastProvider**: Global notification system with auto-dismiss and manual close
- **PasswordField**: Reusable password input with visibility toggle
- **EmptyState**: Consistent empty state presentation with icons and actions

**Updated** Major reorganization with new AppShell layout system, RfidProvider for global state management, dedicated scan pages, and enhanced page components for improved user experience and maintainability.

**Section sources**
- [App.jsx:1-53](file://frontend/src/App.jsx#L1-L53)
- [AppShell.jsx:1-351](file://frontend/src/components/AppShell.jsx#L1-L351)
- [RfidProvider.jsx:1-128](file://frontend/src/components/RfidProvider.jsx#L1-L128)
- [AuthLayout.jsx:1-58](file://frontend/src/components/AuthLayout.jsx#L1-L58)
- [LoginPage.jsx:1-109](file://frontend/src/pages/LoginPage.jsx#L1-L109)
- [RegisterPage.jsx:1-180](file://frontend/src/pages/RegisterPage.jsx#L1-L180)
- [OverviewPage.jsx:1-19](file://frontend/src/pages/OverviewPage.jsx#L1-L19)
- [DevicePage.jsx:1-46](file://frontend/src/pages/DevicePage.jsx#L1-L46)
- [HelmDataPage.jsx:1-48](file://frontend/src/pages/HelmDataPage.jsx#L1-L48)
- [MasterDataPage.jsx:1-13](file://frontend/src/pages/MasterDataPage.jsx#L1-L13)
- [ScanPage.jsx:1-100](file://frontend/src/pages/ScanPage.jsx#L1-L100)

## Architecture Overview
The frontend follows a modern React architecture with client-side routing, real-time data streaming, and component-based organization:

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Router as "react-router-dom"
participant App as "App.jsx"
participant AuthLayout as "AuthLayout"
participant AppShell as "AppShell"
participant RfidProvider as "RfidProvider"
participant Session as "Session Manager"
participant MQTT as "EventSource Stream"
participant API as "Backend API"
Browser->>Router : Initialize BrowserRouter
Router->>App : Render App component
App->>Router : Define Routes (/login, /register, /dashboard, /pindai/*)
Router->>AuthLayout : Render auth pages
Router->>AppShell : Render protected routes
AppShell->>RfidProvider : Wrap with RFID context
RfidProvider->>Session : Check/read JWT session
Session->>LocalStorage : Get/set auth_session
RfidProvider->>MQTT : Connect EventSource stream
MQTT->>API : Real-time data updates
RfidProvider-->>AppShell : Provide RFID state
AppShell-->>Browser : Render updated UI with real-time data
```

**Diagram sources**
- [main.jsx:1-14](file://frontend/src/main.jsx#L1-L14)
- [App.jsx:1-53](file://frontend/src/App.jsx#L1-L53)
- [AppShell.jsx:86-98](file://frontend/src/components/AppShell.jsx#L86-L98)
- [RfidProvider.jsx:45-128](file://frontend/src/components/RfidProvider.jsx#L45-L128)

The architecture emphasizes:
- Client-side routing with motion animations for seamless navigation
- Protected routes with AppShell wrapper for authenticated users
- Global state management through RfidProvider for RFID operations
- Real-time MQTT connectivity via EventSource with automatic reconnection
- JWT authentication with secure token management
- Separation of concerns between auth pages and app shell
- Robust error handling and loading states
- Responsive design patterns with mobile-first approach
- Comprehensive accessibility features throughout

## Detailed Component Analysis

### Login Page Component
Responsibilities:
- User authentication form with email and password fields
- JWT session creation and navigation to dashboard
- Error handling and loading states
- Redirect authenticated users to dashboard
- Consistent layout with AuthLayout component

State model:
- email: string (user input)
- password: string (user input)
- status: 'idle' | 'loading' | 'error'
- error: string (error message)

Authentication flow:
- Form submission triggers API call to `/api/auth/login`
- Success saves JWT token and navigates to dashboard
- Failure displays error message and sets error status

**Updated** Now uses AuthLayout component for consistent authentication page design and PasswordField for enhanced password input experience.

**Section sources**
- [LoginPage.jsx:1-109](file://frontend/src/pages/LoginPage.jsx#L1-L109)

### Register Page Component
Responsibilities:
- New user registration form with validation
- Password confirmation checking
- API integration for user creation
- Success state management and navigation
- Consistent layout with AuthLayout component

Form validation:
- Password match validation
- Required field validation
- Email format validation
- Minimum password length enforcement

**Updated** Enhanced with AuthLayout component and PasswordField for improved user experience and consistent design patterns.

**Section sources**
- [RegisterPage.jsx:1-180](file://frontend/src/pages/RegisterPage.jsx#L1-L180)

### App Shell Component
Responsibilities:
- Collapsible sidebar navigation with responsive behavior
- Topbar with dynamic title and device status indicators
- Content area with tab-based switching and motion animations
- User session management and logout functionality
- Protected route access control with JWT validation
- RfidProvider integration for global RFID state management

Features:
- Mobile drawer navigation with ESC key support
- Desktop collapsible sidebar with localStorage persistence
- Active route highlighting and navigation hints
- Real-time device status display on device page
- Accessibility features including ARIA labels and keyboard navigation
- Error display with retry functionality

**Updated** Completely redesigned with app shell pattern providing professional enterprise-grade navigation, RfidProvider integration, and enhanced user interface.

**Section sources**
- [AppShell.jsx:1-351](file://frontend/src/components/AppShell.jsx#L1-L351)

### RfidProvider Component
Responsibilities:
- Global RFID state management across application
- Real-time MQTT connection establishment and maintenance
- Snapshot data synchronization with backend
- Action methods for scan, control, reset, and retry operations
- Error handling and recovery mechanisms
- Connection status monitoring and reporting

State management:
- snapshot: Current device state and RFID data
- error: Error messages for failed operations
- busy: Loading state for async operations
- updatedAt: Last update timestamp for UI refresh

Connection handling:
- Automatic EventSource connection for real-time updates
- HTTP fallback when stream disconnects
- Proper cleanup on component unmount
- Error recovery with automatic reconnection

**New** Centralized state management component that provides RFID functionality throughout the application.

**Section sources**
- [RfidProvider.jsx:1-128](file://frontend/src/components/RfidProvider.jsx#L1-L128)

### Auth Layout Component
Responsibilities:
- Consistent authentication page framework
- Brand panel with product information and feature highlights
- Form card container with proper spacing and typography
- Footer section for additional links and actions

Features:
- Responsive two-column layout on desktop, stacked on mobile
- Animated feature points with staggered entrance
- Flexible content area for different auth forms
- Consistent branding and visual hierarchy

**Updated** Enhanced with motion animations and improved responsive design for better user experience.

**Section sources**
- [AuthLayout.jsx:1-58](file://frontend/src/components/AuthLayout.jsx#L1-L58)

### Overview Page Component
Responsibilities:
- Dashboard overview with KPI metrics and trend visualization
- Real-time snapshot data from RFID events
- Navigation to detailed data pages
- Refresh mechanism based on scan activity

Features:
- Integration with RFID context for real-time data
- Navigation handlers for related pages
- Automatic refresh on new scan activities

**Updated** Simplified page component that focuses on data presentation and navigation with enhanced RFID integration.

**Section sources**
- [OverviewPage.jsx:1-19](file://frontend/src/pages/OverviewPage.jsx#L1-L19)

### Device Page Component
Responsibilities:
- Technical device information display
- RFID statistics and monitoring
- Device control operations
- Reset functionality with confirmation dialog

Features:
- Integration with RFID context for live data
- ConfirmDialog for safe reset operations
- Toast notifications for operation feedback
- Device panels for comprehensive information display

**New** Dedicated page for device management and monitoring with enhanced user interaction.

**Section sources**
- [DevicePage.jsx:1-46](file://frontend/src/pages/DevicePage.jsx#L1-L46)

### Helm Data Page Component
Responsibilities:
- Helm data management interface
- Tabbed navigation between data and resume views
- Real-time data updates from RFID context
- Animation transitions between tabs

Features:
- Tab-based interface with motion animations
- Integration with RFID context for live data
- Refresh mechanism based on scan activity
- Accessible tab navigation with proper ARIA attributes

**New** Specialized page for helm data management with enhanced user interface and real-time updates.

**Section sources**
- [HelmDataPage.jsx:1-48](file://frontend/src/pages/HelmDataPage.jsx#L1-L48)

### Master Data Page Component
Responsibilities:
- Master data management interface
- Color and variant data editing
- Grid layout for multiple data panels

Features:
- MasterDataPanel components for each data type
- Configurable maxLength for different data types
- Responsive grid layout

**New** Simplified page component that provides master data management functionality.

**Section sources**
- [MasterDataPage.jsx:1-13](file://frontend/src/pages/MasterDataPage.jsx#L1-L13)

### Scan Page Component
Responsibilities:
- Unified scan interface for multiple operational modes
- Registration mode for single tag scanning
- Finish good mode for multi-tag scanning
- Loading mode for multi-tag scanning
- Mode-specific UI and behavior

Mode handling:
- registrasi: Single tag registration with form completion
- finish_good: Multi-tag scanning for finished goods
- muat: Multi-tag scanning for loading operations

Features:
- Mode-specific icons, labels, and status messages
- Active state management for scan operations
- Integration with RFID context for scan operations
- Responsive layout for different scan results

**New** Centralized scan interface that handles all three operational modes with appropriate UI and behavior for each.

**Section sources**
- [ScanPage.jsx:1-100](file://frontend/src/pages/ScanPage.jsx#L1-L100)

### UI Component Library

#### Confirm Dialog Component
Responsibilities:
- Accessible confirmation dialogs with proper focus management
- Loading states during async operations
- Keyboard navigation and escape key support
- Portal rendering for proper z-index management

Features:
- Customizable tone (danger/primary)
- Configurable labels and descriptions
- Focus trap and return focus on close
- Animation with motion library

**Updated** Enhanced with improved accessibility and animation support.

**Section sources**
- [ConfirmDialog.jsx:1-116](file://frontend/src/components/ui/ConfirmDialog.jsx#L1-L116)

#### Toast Provider Component
Responsibilities:
- Global notification system with toast messages
- Auto-dismiss functionality with configurable duration
- Manual dismiss capability
- Tone-based styling (success, error, info)

Features:
- Context-based API for showing/hiding toasts
- Animation with motion library
- Proper cleanup of timers and event listeners
- Screen reader friendly with aria-live regions

**Updated** Enhanced with improved animation and accessibility features.

**Section sources**
- [ToastProvider.jsx:1-92](file://frontend/src/components/ui/ToastProvider.jsx#L1-L92)

#### Password Field Component
Responsibilities:
- Reusable password input with visibility toggle
- Form validation and error display
- Accessibility features including proper labels and ARIA attributes
- Consistent styling with design system

Features:
- Eye icon toggle for password visibility
- Error state display with alert styling
- Hint text support
- Disabled state handling

**Updated** Standardizes password input behavior across the application with enhanced accessibility.

**Section sources**
- [PasswordField.jsx:1-59](file://frontend/src/components/ui/PasswordField.jsx#L1-L59)

#### Empty State Component
Responsibilities:
- Consistent empty state presentation
- Icon, title, hint, and action support
- Compact mode for smaller spaces
- Flexible content area

Features:
- Optional icon display
- Configurable compact sizing
- Action button support
- Clean, minimal design

**Updated** Enhanced with improved styling and flexibility options.

**Section sources**
- [EmptyState.jsx:1-17](file://frontend/src/components/ui/EmptyState.jsx#L1-L17)

## Authentication System
The application implements a robust JWT-based authentication system with enhanced UI/UX:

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
- [LoginPage.jsx:21-46](file://frontend/src/pages/LoginPage.jsx#L21-L46)
- [session.js:1-20](file://frontend/src/lib/session.js#L1-L20)
- [AppShell.jsx:86-98](file://frontend/src/components/AppShell.jsx#L86-L98)

**Section sources**
- [session.js:1-20](file://frontend/src/lib/session.js#L1-L20)
- [AppShell.jsx:86-98](file://frontend/src/components/AppShell.jsx#L86-L98)

## Real-time Data Management
The application uses EventSource for real-time MQTT data streaming with centralized state management:

### RfidProvider State Management
- **Global State**: Centralized RFID snapshot, error, and busy states
- **Real-time Updates**: Automatic EventSource connection for live data
- **Action Methods**: scan, control, reset, and retry operations
- **Error Handling**: Automatic reconnection and error state management
- **Connection Monitoring**: Tracks broker connection status and device online/offline state

### MQTT Event Handling (rfid.js)
- **connectRfidEvents()**: Establishes EventSource connection for real-time updates
- **fetchSnapshot()**: Gets current device state via HTTP
- **sendControl()**: Sends control commands to device
- **startScanSession()**: Initiates scan sessions for different modes
- **resetStats()**: Resets RFID statistics

### Real-time Features
- Automatic reconnection on errors
- Query parameter token passing for authentication
- Graceful error handling for malformed frames
- Cleanup function for proper resource disposal
- Session-based scan operations with mode support

```mermaid
sequenceDiagram
participant AppShell as "AppShell"
participant RfidProvider as "RfidProvider"
participant EventSource as "EventSource"
participant Backend as "Backend Server"
AppShell->>RfidProvider : Initialize RFID context
RfidProvider->>EventSource : connectRfidEvents()
EventSource->>Backend : GET /api/rfid/events?token=...
Backend-->>EventSource : Real-time JSON updates
EventSource-->>RfidProvider : onSnapshot(data)
RfidProvider->>RfidProvider : setSnapshot(data)
RfidProvider-->>AppShell : Provide updated state
Note over AppShell : UI updates automatically
```

**Diagram sources**
- [RfidProvider.jsx:45-128](file://frontend/src/components/RfidProvider.jsx#L45-L128)
- [rfid.js:22-38](file://frontend/src/lib/rfid.js#L22-L38)
- [AppShell.jsx:106-107](file://frontend/src/components/AppShell.jsx#L106-L107)

**Section sources**
- [RfidProvider.jsx:1-128](file://frontend/src/components/RfidProvider.jsx#L1-L128)
- [rfid.js:1-39](file://frontend/src/lib/rfid.js#L1-L39)
- [AppShell.jsx:106-107](file://frontend/src/components/AppShell.jsx#L106-L107)

## API Integration
The application uses centralized API utilities for consistent request handling:

### API Utilities (api.js)
- **apiRequest()**: Centralized fetch wrapper with error handling
- **getToken()**: Retrieves JWT token from session

### API Endpoints
- **Authentication**: `/api/auth/login`, `/api/auth/register`
- **RFID Operations**: `/api/rfid/data`, `/api/rfid/control`, `/api/rfid/mode`, `/api/rfid/reset`, `/api/rfid/events`
- **Helmet Management**: `/helm`, `/helm/summary`, `/helm/trend`, `/helm/{id}`
- **Scan Logs**: `/scan-log`
- **Master Data**: `/{kind}`, `/{kind}/{id}`

### Error Handling Patterns
- Consistent error message display
- Loading state management
- Network error recovery
- Validation error feedback

**Updated** Enhanced with RFID-specific endpoints and improved error handling patterns.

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

**Updated** Completely redesigned styling system with comprehensive CSS custom properties, app shell pattern, responsive design principles, and enhanced accessibility features.

**Section sources**
- [index.css:1-97](file://frontend/src/index.css#L1-L97)
- [App.css:1-200](file://frontend/src/App.css#L1-L200)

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
App --> Motion["motion/react"]
App --> Lucide["lucide-react"]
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
- Motion animations optimized with reduced motion support

### Real-time Data Optimization
- EventSource for efficient real-time updates
- Debounced API calls for search functionality
- Selective component re-rendering based on props changes
- Proper cleanup of event listeners and subscriptions
- Centralized state management through RfidProvider reduces redundant connections

### State Management
- Local state for component-specific data
- Session persistence with JWT tokens
- Minimal re-renders through proper state updates
- Efficient array operations for data management
- Global RFID state prevents duplicate connections and state synchronization issues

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
- **RfidProvider not initializing**: Ensure component is wrapped within RfidProvider context

### App Shell Issues
- **Sidebar not collapsing**: Check localStorage permissions and media query breakpoints
- **Drawer not closing**: Verify ESC key handler and click outside detection
- **Navigation not updating**: Ensure active route matching logic is correct
- **Device status not showing**: Verify RFID context provider wrapping
- **Protected routes redirecting**: Check session validation in AppShell component

### RfidProvider Issues
- **useRfid hook throwing error**: Ensure component is wrapped within RfidProvider
- **State not updating**: Verify EventSource connection and error handling
- **Scan operations failing**: Check backend API availability and token authentication
- **Connection not reconnecting**: Verify error handling and cleanup logic

### UI Component Issues
- **Toasts not appearing**: Check ToastProvider context wrapping
- **Dialogs not focusing**: Verify portal rendering and focus management
- **Password field not toggling**: Ensure proper event handling and state updates
- **Empty states not displaying**: Check conditional rendering logic

### Scan Page Issues
- **Mode not switching**: Verify mode prop and MODE_PAGES configuration
- **Scan button not responding**: Check busy state and RFID context availability
- **Multi-scan not working**: Verify scan mode and session management
- **Registration form not appearing**: Check single vs multi-scan mode logic

### Development Environment
- **Hot reload not working**: Verify Vite configuration and file watching settings
- **API proxy failing**: Check VITE_API_PROXY_TARGET environment variable
- **Port conflicts**: Ensure ports 5173 (frontend) and 3000 (backend) are available
- **MQTT connection issues**: Verify MQTT broker configuration and network access

### Mobile Responsiveness
- **Layout issues on mobile**: Test with device emulation and adjust media queries
- **Touch interaction problems**: Ensure proper touch event handling
- **Font scaling issues**: Verify fluid typography calculations
- **Drawer overlay problems**: Check z-index and backdrop styling

**Updated** Added troubleshooting guidance for new app shell pattern, RfidProvider, scan pages, and responsive design issues.

**Section sources**
- [App.jsx:1-53](file://frontend/src/App.jsx#L1-L53)
- [AppShell.jsx:1-351](file://frontend/src/components/AppShell.jsx#L1-L351)
- [RfidProvider.jsx:1-128](file://frontend/src/components/RfidProvider.jsx#L1-L128)
- [ScanPage.jsx:1-100](file://frontend/src/pages/ScanPage.jsx#L1-L100)
- [ToastProvider.jsx:1-92](file://frontend/src/components/ui/ToastProvider.jsx#L1-L92)
- [ConfirmDialog.jsx:1-116](file://frontend/src/components/ui/ConfirmDialog.jsx#L1-L116)
- [rfid.js:1-39](file://frontend/src/lib/rfid.js#L1-L39)
- [vite.config.js](file://frontend/vite.config.js)

## Conclusion
The frontend has been completely transformed from a simple hello-world interface into a sophisticated industrial-grade React application. The major reorganization introduces a professional AppShell layout system with collapsible sidebar navigation, centralized RfidProvider for global state management, dedicated scan pages for different operational modes, and enhanced authentication layouts through AuthLayout. The addition of motion animations, accessibility features, and responsive design creates an intuitive user interface suitable for industrial environments. The application maintains excellent developer experience through Vite's hot reloading and Docker support while delivering a polished user interface with comprehensive design system built on CSS custom properties. The modular component structure, robust real-time data handling through RfidProvider, and efficient API integration create a solid foundation for future enhancements and scalability in production environments.