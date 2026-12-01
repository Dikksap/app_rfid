# Frontend Architecture

<cite>
**Referenced Files in This Document**
- [App.jsx](file://frontend/src/App.jsx)
- [App.css](file://frontend/src/App.css)
- [index.css](file://frontend/src/index.css)
- [vite.config.js](file://frontend/vite.config.js)
- [package.json](file://frontend/package.json)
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
This document describes the React frontend built with Vite. It focuses on the main component structure, state management using hooks for API integration, connection status display, CSS styling approach, and Vite configuration including development server and proxy setup. It also covers component lifecycle, data fetching patterns, UI state management, responsive design considerations, and accessibility features.

## Project Structure
The frontend is a minimal React application scaffolded with Vite:
- Entry point renders the root component.
- The root component fetches a backend endpoint and displays connection status.
- Styles are split into global (index.css) and component-level (App.css).
- Vite config sets up the React plugin, dev server, and API proxy.

```mermaid
graph TB
A["frontend/src/main.jsx"] --> B["frontend/src/App.jsx"]
B --> C["frontend/src/App.css"]
A --> D["frontend/src/index.css"]
E["frontend/vite.config.js"] --> F["Development Server<br/>Proxy /api -> http://localhost:3000"]
G["frontend/package.json"] --> H["Scripts: dev, build, preview"]
```

**Diagram sources**
- [App.jsx:1-72](file://frontend/src/App.jsx#L1-L72)
- [App.css:1-91](file://frontend/src/App.css#L1-L91)
- [index.css:1-24](file://frontend/src/index.css#L1-L24)
- [vite.config.js:1-13](file://frontend/vite.config.js#L1-L13)
- [package.json:1-24](file://frontend/package.json#L1-L24)

**Section sources**
- [App.jsx:1-72](file://frontend/src/App.jsx#L1-L72)
- [App.css:1-91](file://frontend/src/App.css#L1-L91)
- [index.css:1-24](file://frontend/src/index.css#L1-L24)
- [vite.config.js:1-13](file://frontend/vite.config.js#L1-L13)
- [package.json:1-24](file://frontend/package.json#L1-L24)

## Core Components
- App.jsx is the single root component that:
  - Manages UI state for message, connection status, and error text.
  - Uses useEffect to perform an initial API call to /api/hello.
  - Renders a card with a connection indicator and conditional content based on status.
  - Imports App.css for component-specific styles.

Key responsibilities:
- State initialization and updates via useState.
- Side effect for data fetching via useEffect.
- Conditional rendering for connected/disconnected states.
- Accessibility attributes for status feedback.

**Section sources**
- [App.jsx:1-72](file://frontend/src/App.jsx#L1-L72)

## Architecture Overview
The frontend follows a simple client-side architecture:
- React app runs in the browser.
- During development, Vite serves static assets and proxies API requests to the backend.
- The root component performs a one-time fetch on mount and updates UI state accordingly.

```mermaid
sequenceDiagram
participant DevServer as "Vite Dev Server"
participant Browser as "Browser"
participant App as "App.jsx"
participant Backend as "Express Backend"
Browser->>DevServer : GET / (HTML/JS/CSS)
DevServer-->>Browser : Static assets
Browser->>App : Render App()
App->>App : useEffect(() => loadMessage())
App->>DevServer : GET /api/hello
DevServer->>Backend : Proxy GET /api/hello
Backend-->>DevServer : JSON response
DevServer-->>App : Response
App->>App : Update state (message, status)
App-->>Browser : Re-render with connection status
```

**Diagram sources**
- [App.jsx:9-36](file://frontend/src/App.jsx#L9-L36)
- [vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)

## Detailed Component Analysis

### App Component
Responsibilities:
- Initialize state variables for message, status, and error.
- On mount, call the backend endpoint and update state based on success or failure.
- Render a connection indicator with semantic role and aria-hidden for the dot.
- Show the fetched message when connected, or an error hint when disconnected.

State model:
- message: string (fetched payload)
- status: 'loading' | 'connected' | 'disconnected'
- error: string (error message)

Lifecycle and data flow:
- useEffect runs once on mount.
- Fetch request to /api/hello.
- Success path: set message and status to 'connected'.
- Error path: set error and status to 'disconnected'.
- Cleanup function prevents state updates after unmount.

Accessibility:
- Connection block uses role="status" for screen readers.
- Decorative dot uses aria-hidden="true".

Responsive design:
- Card width adapts using min() and clamp().
- Typography scales with clamp() for fluid sizing.
- Grid layout centers content vertically and horizontally.

```mermaid
flowchart TD
Start(["Component Mount"]) --> Init["Initialize state:<br/>message='', status='loading', error=''"]
Init --> Effect["useEffect runs once"]
Effect --> Fetch["fetch('/api/hello')"]
Fetch --> Ok{"Response ok?"}
Ok --> |Yes| Parse["Parse JSON"]
Parse --> SetConnected["Set message and status='connected'"]
Ok --> |No| SetError["Set error and status='disconnected'"]
SetConnected --> Render["Render UI with connection indicator"]
SetError --> Render
Render --> End(["Unmount cleanup"])
```

**Diagram sources**
- [App.jsx:4-36](file://frontend/src/App.jsx#L4-L36)
- [App.jsx:38-68](file://frontend/src/App.jsx#L38-L68)

**Section sources**
- [App.jsx:1-72](file://frontend/src/App.jsx#L1-L72)

### Styling Approach
Global styles (index.css):
- Defines CSS custom properties for fonts and colors.
- Resets box-sizing and sets body baseline styles.

Component styles (App.css):
- Layout grid and centered card.
- Fluid typography and spacing using clamp().
- Connection indicator variants for different statuses.
- Stack badges for technology labels.

Responsive considerations:
- Use of clamp() and min() ensures scalable layouts across viewports.
- Flexbox and Grid provide flexible alignment and wrapping.

Accessibility:
- Semantic roles and aria attributes improve assistive technology support.

**Section sources**
- [index.css:1-24](file://frontend/src/index.css#L1-L24)
- [App.css:1-91](file://frontend/src/App.css#L1-L91)

### Vite Configuration
- Plugin: @vitejs/plugin-react enables JSX and React Fast Refresh.
- Development server:
  - Serves the app during development.
  - Proxies requests starting with /api to http://localhost:3000.
- Scripts:
  - dev: start development server.
  - build: production build.
  - preview: preview production build locally.

```mermaid
graph LR
Client["Browser"] --> Vite["Vite Dev Server"]
Vite --> Proxy["Proxy '/api' -> http://localhost:3000"]
Proxy --> Backend["Express Backend"]
```

**Diagram sources**
- [vite.config.js:1-13](file://frontend/vite.config.js#L1-L13)

**Section sources**
- [vite.config.js:1-13](file://frontend/vite.config.js#L1-L13)
- [package.json:1-24](file://frontend/package.json#L1-L24)

## Dependency Analysis
Internal dependencies:
- App.jsx imports React hooks and its own stylesheet.
- index.css provides global base styles applied to the entire app.

External dependencies:
- React and ReactDOM runtime libraries.
- Vite and React plugin for build tooling and development experience.

```mermaid
graph TB
AppJSX["App.jsx"] --> Hooks["React Hooks: useState, useEffect"]
AppJSX --> AppCSS["App.css"]
MainJSX["main.jsx"] --> AppJSX
MainJSX --> IndexCSS["index.css"]
PackageJSON["package.json"] --> Runtime["react, react-dom"]
PackageJSON --> Tooling["@vitejs/plugin-react, vite"]
```

**Diagram sources**
- [App.jsx:1-3](file://frontend/src/App.jsx#L1-L3)
- [package.json:12-21](file://frontend/package.json#L12-L21)

**Section sources**
- [App.jsx:1-3](file://frontend/src/App.jsx#L1-L3)
- [package.json:12-21](file://frontend/package.json#L12-L21)

## Performance Considerations
- Single network request on mount reduces unnecessary re-renders.
- Cleanup in useEffect avoids state updates after unmount, preventing memory leaks.
- CSS clamp() and min() reduce layout recalculations by avoiding media queries where possible.
- Using native fetch avoids extra bundle size from HTTP clients.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Backend not reachable:
  - Ensure the backend is running at http://localhost:3000.
  - Confirm Vite dev server is running and proxy is configured for /api.
- CORS or network errors:
  - Verify the backend responds to requests proxied by Vite.
  - Check browser console for detailed error messages.
- UI shows disconnected:
  - Inspect the error state and ensure the backend returns a valid JSON response.
  - Validate that the fetch URL matches the proxy configuration.

Operational tips:
- Use the development server’s proxy to avoid CORS during local development.
- Monitor the connection indicator and error text to quickly identify connectivity problems.

**Section sources**
- [App.jsx:9-36](file://frontend/src/App.jsx#L9-L36)
- [vite.config.js:7-11](file://frontend/vite.config.js#L7-L11)

## Conclusion
The frontend is a lightweight React application powered by Vite. The root component manages UI state and performs a single API call to display connection status and a backend-provided message. Styles are organized into global and component layers, emphasizing responsive design and accessibility. Vite’s dev server and proxy simplify local development by forwarding API requests to the backend. This architecture provides a clear foundation for extending functionality while maintaining simplicity and performance.

[No sources needed since this section summarizes without analyzing specific files]