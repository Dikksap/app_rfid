# API Reference

<cite>
**Referenced Files in This Document**   
- [app.js](file://backend/app.js)
- [auth.js](file://backend/routes/auth.js)
- [users.js](file://backend/routes/users.js)
- [user.js](file://backend/models/user.js)
- [errors.js](file://backend/lib/errors.js)
- [database.js](file://backend/config/database.js)
- [LoginPage.jsx](file://frontend/src/pages/LoginPage.jsx)
- [RegisterPage.jsx](file://frontend/src/pages/RegisterPage.jsx)
- [session.js](file://frontend/src/lib/session.js)
- [package.json (frontend)](file://frontend/package.json)
</cite>

## Update Summary
**Changes Made**   
- Updated authentication endpoints documentation with JWT-based login flow
- Added comprehensive user management CRUD operations documentation
- Replaced basic health check endpoints with production-ready endpoints including database health checks
- Updated client-side integration examples to show authentication and user management flows
- Enhanced error handling patterns and security considerations

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Authentication Endpoints](#authentication-endpoints)
6. [User Management Endpoints](#user-management-endpoints)
7. [Health Check Endpoints](#health-check-endpoints)
8. [Client-Side Integration](#client-side-integration)
9. [Security Considerations](#security-considerations)
10. [Error Handling Patterns](#error-handling-patterns)
11. [Troubleshooting Guide](#troubleshooting-guide)
12. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive API documentation for the backend endpoints, focusing on JWT-based authentication and user management functionality. The application includes secure authentication flows, comprehensive user CRUD operations, and production-ready health monitoring endpoints.

The project is a full-stack application with:
- Backend: Express server with JWT authentication, user management, and database connectivity
- Frontend: React application using Vite that implements authentication flows and user interactions

**Section sources**
- [app.js:1-37](file://backend/app.js#L1-L37)
- [auth.js:1-49](file://backend/routes/auth.js#L1-L49)
- [users.js:1-170](file://backend/routes/users.js#L1-L170)

## Project Structure
At a high level:
- backend/ contains the Express server with modular route handlers
- frontend/ contains the React app built with Vite
- Authentication is handled via JWT tokens stored in localStorage
- User data is managed through RESTful endpoints with proper validation

```mermaid
graph TB
subgraph "Frontend"
FE["React App<br/>Vite Dev Server"]
AUTH["Auth State<br/>localStorage"]
end
subgraph "Backend"
BE["Express Server<br/>Node.js"]
AUTH_ROUTES["/api/auth/*<br/>JWT Authentication"]
USER_ROUTES["/api/users/*<br/>CRUD Operations"]
DB["MariaDB<br/>Sequelize ORM"]
end
FE --> AUTH
FE --> BE
BE --> AUTH_ROUTES
BE --> USER_ROUTES
BE --> DB
```

**Diagram sources**
- [app.js:29-30](file://backend/app.js#L29-L30)
- [auth.js:21-46](file://backend/routes/auth.js#L21-L46)
- [users.js:65-167](file://backend/routes/users.js#L65-L167)

**Section sources**
- [app.js:1-37](file://backend/app.js#L1-L37)
- [package.json (frontend):1-25](file://frontend/package.json#L1-L25)

## Core Components
- **Authentication System**: JWT-based authentication with secure password hashing
- **User Management**: Complete CRUD operations with input validation
- **Health Monitoring**: Application and database health check endpoints
- **Error Handling**: Centralized error handling with specific HTTP status codes

Key responsibilities:
- Backend: Secure authentication, user data management, database operations
- Frontend: Authentication flows, session management, form validation

**Section sources**
- [auth.js:9-46](file://backend/routes/auth.js#L9-L46)
- [users.js:23-167](file://backend/routes/users.js#L23-L167)
- [app.js:12-30](file://backend/app.js#L12-L30)

## Architecture Overview
The runtime flow uses JWT tokens for stateless authentication. The frontend stores tokens in localStorage and includes them in subsequent requests.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Frontend as "React App"
participant Backend as "Express Server"
participant Database as "MariaDB"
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
```

**Diagram sources**
- [RegisterPage.jsx:31-53](file://frontend/src/pages/RegisterPage.jsx#L31-L53)
- [LoginPage.jsx:23-42](file://frontend/src/pages/LoginPage.jsx#L23-L42)
- [auth.js:21-46](file://backend/routes/auth.js#L21-L46)
- [users.js:94-111](file://backend/routes/users.js#L94-L111)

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
- [auth.js:9-19](file://backend/routes/auth.js#L9-L19)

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
- [users.js:23-63](file://backend/routes/users.js#L23-L63)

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
- [app.js:12-14](file://backend/app.js#L12-L14)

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
- [app.js:16-23](file://backend/app.js#L16-L23)

## Client-Side Integration

### Authentication Flow
The React frontend implements a complete authentication flow with JWT token management.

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
```

**Diagram sources**
- [LoginPage.jsx:14-42](file://frontend/src/pages/LoginPage.jsx#L14-L42)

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
- [RegisterPage.jsx:19-53](file://frontend/src/pages/RegisterPage.jsx#L19-L53)

### Session Management
The frontend uses localStorage to persist authentication tokens and user data.

Key features:
- Token storage and retrieval from localStorage
- Automatic navigation based on authentication state
- Form validation before API calls
- Error handling and user feedback

**Section sources**
- [LoginPage.jsx:1-110](file://frontend/src/pages/LoginPage.jsx#L1-L110)
- [RegisterPage.jsx:1-175](file://frontend/src/pages/RegisterPage.jsx#L1-L175)
- [session.js:1-20](file://frontend/src/lib/session.js#L1-L20)

## Security Considerations

### Password Security
- Passwords are hashed using bcrypt with 10 salt rounds
- Passwords are never returned in API responses
- Input validation ensures minimum password length requirements

### JWT Implementation
- Tokens include user ID, email, and name
- Configurable expiration time via environment variables
- Secret key validation prevents unauthorized token generation

### Input Validation
- Email validation with lowercase normalization
- Name field validation with length constraints
- Password strength requirements enforced

### Database Security
- Sequelize ORM used for parameterized queries
- Unique constraints on email addresses
- Proper error handling for database operations

**Section sources**
- [auth.js:9-19](file://backend/routes/auth.js#L9-L19)
- [users.js:23-63](file://backend/routes/users.js#L23-L63)
- [user.js:6-35](file://backend/models/user.js#L6-L35)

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
- 401 Unauthorized: Invalid credentials
- 404 Not Found: Resource not found
- 409 Conflict: Duplicate resource (e.g., email already exists)
- 503 Service Unavailable: Database or internal server errors

### Custom Error Types
- SequelizeUniqueConstraintError: Returns 409 for duplicate emails
- SequelizeValidationError: Returns 400 with validation messages
- Generic errors: Return 503 with error details

**Section sources**
- [errors.js:1-16](file://backend/lib/errors.js#L1-L16)
- [users.js:94-167](file://backend/routes/users.js#L94-L167)

## Troubleshooting Guide

### Common Issues and Solutions

#### Authentication Problems
- **Issue**: Login fails with invalid credentials
  - **Solution**: Verify email and password match registered user
  - **Debug**: Check backend logs for bcrypt comparison results

- **Issue**: JWT token not working
  - **Solution**: Ensure JWT_SECRET environment variable is set
  - **Debug**: Verify token expiration and signature validation

#### Database Connection Issues
- **Issue**: Database health check fails
  - **Solution**: Check database credentials and service availability
  - **Debug**: Review database configuration and connection pool settings

#### API Request Failures
- **Issue**: CORS errors in development
  - **Solution**: Configure Vite dev server proxy for /api routes
  - **Debug**: Check network tab for request/response details

#### User Management Errors
- **Issue**: Email already exists error
  - **Solution**: Use different email address for registration
  - **Debug**: Check database unique constraints

### Development Setup
- Ensure both frontend and backend services are running
- Verify environment variables are properly configured
- Check database connectivity and migrations

**Section sources**
- [database.js:28-45](file://backend/config/database.js#L28-L45)
- [app.js:32-36](file://backend/app.js#L32-L36)

## Conclusion
The API system provides a robust foundation for user authentication and management with comprehensive security measures, proper error handling, and production-ready health monitoring. The JWT-based authentication ensures secure stateless sessions, while the user management endpoints offer complete CRUD operations with input validation and data sanitization.

For production deployment, consider implementing:
- Rate limiting for authentication endpoints
- HTTPS enforcement
- Additional middleware for request logging and monitoring
- API versioning strategy for backward compatibility
- Comprehensive testing coverage for all endpoints