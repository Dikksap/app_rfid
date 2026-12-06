# Frontend Architecture

<cite>
**Referenced Files in This Document**
- [App.jsx](file://frontend/src/App.jsx)
- [main.jsx](file://frontend/src/main.jsx)
- [LoginPage.jsx](file://frontend/src/pages/LoginPage.jsx)
- [RegisterPage.jsx](file://frontend/src/pages/RegisterPage.jsx)
- [DashboardPage.jsx](file://frontend/src/pages/DashboardPage.jsx)
- [ScanBarangPanel.jsx](file://frontend/src/components/ScanBarangPanel.jsx)
- [RegistrasiBarangPanel.jsx](file://frontend/src/components/RegistrasiBarangPanel.jsx)
- [session.js](file://frontend/src/lib/session.js)
- [barang.js](file://frontend/src/lib/barang.js)
- [App.css](file://frontend/src/App.css)
- [index.css](file://frontend/src/index.css)
- [vite.config.js](file://frontend/vite.config.js)
- [package.json](file://frontend/package.json)
</cite>

## Update Summary
**Changes Made**
- Complete frontend overhaul from simple hello-world interface to multi-page React application
- Added react-router-dom for client-side routing with login/register/dashboard pages
- Implemented session management with localStorage persistence
- Created tabbed dashboard with barcode scanning and item registration panels
- Updated component structure with proper separation of concerns
- Enhanced state management patterns across all components
- Maintained existing Vite configuration and Docker support

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Session Management](#session-management)
7. [Data Persistence](#data-persistence)
8. [Styling Approach](#styling-approach)
9. [Vite Configuration](#vite-configuration)
10. [Dependency Analysis](#dependency-analysis)
11. [Performance Considerations](#performance-considerations)
12. [Troubleshooting Guide](#troubleshooting-guide)
13. [Conclusion](#conclusion)

## Introduction
This document describes the complete React frontend built with Vite, featuring a multi-page application architecture with authentication, dashboard functionality, and inventory management capabilities. The application includes login/register pages, a tabbed dashboard with barcode scanning and item registration features, session management with localStorage persistence, and comprehensive UI state handling. It maintains the enhanced Docker support and development environment setup while providing a full-featured user experience.

## Project Structure
The frontend is now a comprehensive React application organized into logical modules:
- Entry point wraps the application with BrowserRouter for client-side routing
- Root component manages route definitions and navigation
- Pages directory contains main application screens (Login, Register, Dashboard)
- Components directory houses reusable panel components for specific functionalities
- Lib directory provides utility functions for session management and data persistence
- CSS files maintain responsive design with modern styling approaches

```mermaid
graph TB
A["frontend/src/main.jsx"] --> B["BrowserRouter Provider"]
B --> C["frontend/src/App.jsx"]
C --> D["Route: / -> LoginPage"]
C --> E["Route: /helper -> RegisterPage"]
C --> F["Route: /dashboard -> DashboardPage"]
F --> G["ScanBarangPanel"]
F --> H["RegistrasiBarangPanel"]
G --> I["localStorage: barang_items"]
H --> I
D --> J["localStorage: auth_session"]
E --> J
```

**Diagram sources**
- [main.jsx:1-14](file://frontend/src/main.jsx#L1-L14)
- [App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [LoginPage.jsx:1-110](file://frontend/src/pages/LoginPage.jsx#L1-L110)
- [RegisterPage.jsx:1-175](file://frontend/src/pages/RegisterPage.jsx#L1-L175)
- [DashboardPage.jsx:1-64](file://frontend/src/pages/DashboardPage.jsx#L1-L64)

**Section sources**
- [main.jsx:1-14](file://frontend/src/main.jsx#L1-L14)
- [App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)

## Core Components
The application consists of several key components working together:

### Application Router (App.jsx)
- Manages client-side routing using react-router-dom
- Defines three main routes: login, register, and dashboard
- Provides fallback navigation for undefined routes
- Imports and configures page components

### Authentication Pages
- **LoginPage**: Handles user authentication with form validation and session creation
- **RegisterPage**: Manages new user registration with password confirmation and validation

### Dashboard System
- **DashboardPage**: Main application hub with tabbed navigation and user session management
- **ScanBarangPanel**: Barcode scanning interface with local item matching
- **RegistrasiBarangPanel**: Item registration form with validation and localStorage persistence

**Section sources**
- [App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [LoginPage.jsx:1-110](file://frontend/src/pages/LoginPage.jsx#L1-L110)
- [RegisterPage.jsx:1-175](file://frontend/src/pages/RegisterPage.jsx#L1-L175)
- [DashboardPage.jsx:1-64](file://frontend/src/pages/DashboardPage.jsx#L1-L64)

## Architecture Overview
The frontend follows a modern React architecture with client-side routing and component-based organization:

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Router as "react-router-dom"
participant App as "App.jsx"
participant Page as "Page Components"
participant Session as "Session Manager"
participant Storage as "localStorage"
Browser->>Router : Initialize BrowserRouter
Router->>App : Render App component
App->>Router : Define Routes (/login, /register, /dashboard)
Router->>Page : Navigate to appropriate page
Page->>Session : Check/read session
Session->>Storage : Get/set auth_session
Page->>Page : Handle user interactions
Page->>Storage : Save items/auth data
Page-->>Browser : Render updated UI
```

**Diagram sources**
- [main.jsx:1-14](file://frontend/src/main.jsx#L1-L14)
- [App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [session.js:1-20](file://frontend/src/lib/session.js#L1-L20)

The architecture emphasizes:
- Client-side routing for seamless navigation
- Separation of concerns between pages and components
- Local storage for persistent data management
- Form validation and error handling
- Responsive design patterns

## Detailed Component Analysis

### Login Page Component
Responsibilities:
- User authentication form with email and password fields
- Session creation and navigation to dashboard
- Error handling and loading states
- Redirect authenticated users to dashboard

State model:
- email: string (user input)
- password: string (user input)
- status: 'idle' | 'loading' | 'error'
- error: string (error message)

Authentication flow:
- Form submission triggers API call to `/api/auth/login`
- Success saves session and navigates to dashboard
- Failure displays error message and sets error status

**Section sources**
- [LoginPage.jsx:1-110](file://frontend/src/pages/LoginPage.jsx#L1-L110)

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
- [RegisterPage.jsx:1-175](file://frontend/src/pages/RegisterPage.jsx#L1-L175)

### Dashboard Component
Responsibilities:
- Tabbed navigation between scan and registration features
- User session management and logout functionality
- Dynamic component rendering based on active tab
- Protected route access control

Tab system:
- Scan barang (barcode scanning)
- Registrasi barang (item registration)
- Active tab state management
- Accessible tab button implementation

**Section sources**
- [DashboardPage.jsx:1-64](file://frontend/src/pages/DashboardPage.jsx#L1-L64)

### Barcode Scanning Panel
Responsibilities:
- Barcode code input and processing
- Local item database matching
- Scan history management
- Real-time feedback on item status

Features:
- Auto-focus input for scanner compatibility
- Case-insensitive code matching
- Timestamp tracking for scans
- Visual indicators for registered vs unregistered items

**Section sources**
- [ScanBarangPanel.jsx:1-80](file://frontend/src/components/ScanBarangPanel.jsx#L1-L80)

### Item Registration Panel
Responsibilities:
- Comprehensive item registration form
- Data validation and duplicate checking
- Local storage persistence
- Item list management and display

Form fields:
- Item code (unique identifier)
- Item name
- Category selection (dropdown)
- Unit type selection (dropdown)
- Initial stock quantity

**Section sources**
- [RegistrasiBarangPanel.jsx:1-197](file://frontend/src/components/RegistrasiBarangPanel.jsx#L1-L197)

## Session Management
The application implements a robust session management system using localStorage:

### Session Utilities (session.js)
- **readSession()**: Retrieves and parses session data from localStorage
- **saveSession()**: Stores authentication token and user data
- **clearSession()**: Removes session data for logout functionality

### Session Flow
1. Login success stores `{token, user}` object
2. Protected routes check for valid session
3. Session persists across browser sessions
4. Logout clears session and redirects to login

```mermaid
flowchart TD
Start(["User Login"]) --> AuthAPI["POST /api/auth/login"]
AuthAPI --> Success{"Auth Success?"}
Success --> |Yes| SaveSession["saveSession({token, user})"]
SaveSession --> Navigate["Navigate to /dashboard"]
Success --> |No| ShowError["Display error message"]
Navigate --> ProtectedRoute["Access protected route"]
ProtectedRoute --> CheckSession["readSession()"]
CheckSession --> Valid{"Valid session?"}
Valid --> |Yes| AllowAccess["Allow access"]
Valid --> |No| Redirect["Redirect to /"]
```

**Diagram sources**
- [LoginPage.jsx:18-43](file://frontend/src/pages/LoginPage.jsx#L18-L43)
- [session.js:1-20](file://frontend/src/lib/session.js#L1-L20)
- [DashboardPage.jsx:12-24](file://frontend/src/pages/DashboardPage.jsx#L12-L24)

**Section sources**
- [session.js:1-20](file://frontend/src/lib/session.js#L1-L20)
- [LoginPage.jsx:1-110](file://frontend/src/pages/LoginPage.jsx#L1-L110)
- [DashboardPage.jsx:1-64](file://frontend/src/pages/DashboardPage.jsx#L1-L64)

## Data Persistence
The application uses localStorage for persistent data storage across different domains:

### Item Management (barang.js)
- **readItems()**: Retrieves item array from localStorage with fallback to empty array
- **saveItems()**: Persists item array to localStorage

### Data Models
- **Item**: `{id, kode, nama, kategori, satuan, stok, createdAt}`
- **ScanRecord**: `{id, kode, nama, waktu}`

### Persistence Strategy
- Items stored under key `barang_items`
- Session data stored under key `auth_session`
- Automatic JSON serialization/deserialization
- Error handling for corrupted data

**Section sources**
- [barang.js:1-17](file://frontend/src/lib/barang.js#L1-L17)
- [ScanBarangPanel.jsx:1-80](file://frontend/src/components/ScanBarangPanel.jsx#L1-L80)
- [RegistrasiBarangPanel.jsx:1-197](file://frontend/src/components/RegistrasiBarangPanel.jsx#L1-L197)

## Styling Approach
The application uses a comprehensive CSS approach with modern techniques:

### Global Styles (index.css)
- CSS custom properties for consistent theming
- Font optimization and text rendering settings
- Box-sizing reset and body baseline styles
- Mobile-first responsive design foundation

### Component Styles (App.css)
- **Layout System**: Grid and Flexbox for responsive layouts
- **Typography**: Fluid typography using clamp() for scalable fonts
- **Color System**: Consistent color palette with semantic naming
- **Component Patterns**: Reusable button, form, card, and badge components
- **Responsive Design**: Media queries for mobile adaptation
- **Accessibility**: Focus states, reduced motion support, and semantic HTML

### Design Principles
- **Mobile-First**: Base styles designed for small screens
- **Fluid Layouts**: Use of clamp(), min(), and auto-fit grids
- **Consistent Spacing**: Systematic spacing scale throughout
- **Visual Hierarchy**: Clear distinction between primary and secondary elements
- **Interactive Feedback**: Hover states, focus indicators, and loading states

**Section sources**
- [index.css:1-24](file://frontend/src/index.css#L1-L24)
- [App.css:1-355](file://frontend/src/App.css#L1-L355)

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
- [vite.config.js:1-22](file://frontend/vite.config.js#L1-L22)

**Section sources**
- [vite.config.js:1-22](file://frontend/vite.config.js#L1-L22)
- [package.json:1-25](file://frontend/package.json#L1-L25)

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
- [package.json:12-23](file://frontend/package.json#L12-L23)

**Section sources**
- [package.json:1-25](file://frontend/package.json#L1-L25)

## Performance Considerations
The application implements several performance optimizations:

### Client-Side Routing
- Single-page application behavior without full page reloads
- Lazy loading potential for future route expansion
- Efficient navigation between pages

### State Management
- Local state for component-specific data
- localStorage for persistent data (no re-fetching on refresh)
- Minimal re-renders through proper state updates

### Data Handling
- Local storage operations are synchronous and fast
- No unnecessary API calls for static data
- Efficient array operations for item management

### Build Optimization
- Vite's optimized build process
- Tree shaking for unused code removal
- Asset optimization for production builds

## Troubleshooting Guide
Common issues and resolutions for the multi-page application:

### Routing Issues
- **Pages not loading**: Verify react-router-dom installation and BrowserRouter setup
- **Navigation not working**: Check Route definitions in App.jsx
- **Protected routes redirecting**: Ensure session exists before accessing protected routes

### Authentication Problems
- **Login not working**: Verify `/api/auth/login` endpoint availability
- **Session not persisting**: Check localStorage permissions and browser settings
- **Auto-redirect loops**: Validate session checking logic in protected routes

### Data Persistence Issues
- **Items not saving**: Check localStorage availability and CORS policies
- **Session corruption**: Clear localStorage and re-authenticate
- **Data migration errors**: Implement proper error handling for malformed data

### Development Environment
- **Hot reload not working**: Verify Vite configuration and file watching settings
- **API proxy failing**: Check VITE_API_PROXY_TARGET environment variable
- **Port conflicts**: Ensure ports 5173 (frontend) and 3000 (backend) are available

### Mobile Responsiveness
- **Layout issues on mobile**: Test with device emulation and adjust media queries
- **Touch interaction problems**: Ensure proper touch event handling
- **Font scaling issues**: Verify fluid typography calculations

**Section sources**
- [App.jsx:1-19](file://frontend/src/App.jsx#L1-L19)
- [LoginPage.jsx:1-110](file://frontend/src/pages/LoginPage.jsx#L1-L110)
- [DashboardPage.jsx:1-64](file://frontend/src/pages/DashboardPage.jsx#L1-L64)
- [vite.config.js:1-22](file://frontend/vite.config.js#L1-L22)

## Conclusion
The frontend has been completely transformed from a simple hello-world interface into a comprehensive multi-page React application. The new architecture provides a full-featured user experience with authentication, dashboard functionality, barcode scanning, and item registration capabilities. The application maintains excellent developer experience through Vite's hot reloading and Docker support while delivering a polished user interface with responsive design and accessibility features. The modular component structure, robust session management, and efficient data persistence create a solid foundation for future enhancements and scalability.