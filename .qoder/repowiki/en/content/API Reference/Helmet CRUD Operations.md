# Helmet CRUD Operations

<cite>
**Referenced Files in This Document**
- [helmService.js](file://backend/lib/helmService.js)
- [rfidStore.js](file://backend/lib/rfidStore.js)
- [helm.js](file://backend/routes/helm.js)
- [rfid.js](file://backend/routes/rfid.js)
- [helm.js](file://backend/models/helm.js)
- [scanLog.js](file://backend/models/scanLog.js)
- [20261205100000-create-helm-tables.js](file://backend/database/migrations/20261205100000-create-helm-tables.js)
- [helm.js](file://frontend/src/lib/helm.js)
- [api.js](file://frontend/src/lib/api.js)
- [rfid.js](file://frontend/src/lib/rfid.js)
- [HelmRegisterForm.jsx](file://frontend/src/components/HelmRegisterForm.jsx)
- [HelmDataTab.jsx](file://frontend/src/components/HelmDataTab.jsx)
- [HelmResumeTab.jsx](file://frontend/src/components/HelmResumeTab.jsx)
- [HelmDataPage.jsx](file://frontend/src/pages/HelmDataPage.jsx)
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

This document explains the helmet registration, status lifecycle, and scan-driven recording behavior implemented by the backend and frontend modules referenced in this repository. The focus is on how a scanned RFID tag becomes a registered helmet, how it moves through `terdaftar`, `finish_good`, and `keluar` states, and how each scan result is recorded for auditability.

The current implementation keeps scanning logic in one backend record mode and exposes HTTP endpoints plus Server-Sent Events for the frontend. The project author has also declared a target structure where three separate operator pages will use fixed modes: registration, finish good, and loading. That target is documented as a future design goal rather than existing code.

## Project Structure

The relevant parts of the repository are organized into backend services, models, routes, database migrations, and frontend components that call those routes.

```mermaid
graph TB
subgraph "Frontend"
Api["api.js"]
HelmLib["lib/helm.js"]
RfidLib["lib/rfid.js"]
RegisterForm["HelmRegisterForm.jsx"]
DataTab["HelmDataTab.jsx"]
ResumeTab["HelmResumeTab.jsx"]
DataPage["HelmDataPage.jsx"]
end
subgraph "Backend"
HelmRoutes["routes/helm.js"]
RfidRoutes["routes/rfid.js"]
HelmService["lib/helmService.js"]
RfidStore["lib/rfidStore.js"]
HelmModel["models/helm.js"]
ScanLogModel["models/scanLog.js"]
Migration["migrations/...create-helm-tables.js"]
end
Api --> HelmLib
Api --> RfidLib
HelmLib --> HelmRoutes
RfidLib --> RfidRoutes
RegisterForm --> HelmLib
DataTab --> HelmLib
DataTab --> RfidLib
ResumeTab --> HelmLib
HelmRoutes --> HelmService
HelmRoutes --> HelmModel
HelmRoutes --> ScanLogModel
RfidRoutes --> RfidStore
RfidStore --> HelmService
HelmService --> HelmModel
HelmService --> ScanLogModel
Migration --> HelmModel
Migration --> ScanLogModel
```

**Diagram sources**
- [helm.js:1-327](file://backend/routes/helm.js#L1-L327)
- [rfid.js:1-142](file://backend/routes/rfid.js#L1-L142)
- [helmService.js:1-117](file://backend/lib/helmService.js#L1-L117)
- [rfidStore.js:1-465](file://backend/lib/rfidStore.js#L1-L465)
- [helm.js:1-56](file://backend/models/helm.js#L1-L56)
- [scanLog.js:1-52](file://backend/models/scanLog.js#L1-L52)
- [20261205100000-create-helm-tables.js:1-127](file://backend/database/migrations/20261205100000-create-helm-tables.js#L1-L127)
- [api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [helm.js:1-118](file://frontend/src/lib/helm.js#L1-L118)
- [rfid.js:1-40](file://frontend/src/lib/rfid.js#L1-L40)
- [HelmRegisterForm.jsx:1-156](file://frontend/src/components/HelmRegisterForm.jsx#L1-L156)
- [HelmDataTab.jsx:1-556](file://frontend/src/components/HelmDataTab.jsx#L1-L556)
- [HelmResumeTab.jsx:1-324](file://frontend/src/components/HelmResumeTab.jsx#L1-L324)
- [HelmDataPage.jsx:1-48](file://frontend/src/pages/HelmDataPage.jsx#L1-L48)

**Section sources**
- [helm.js:1-327](file://backend/routes/helm.js#L1-L327)
- [rfid.js:1-142](file://backend/routes/rfid.js#L1-L142)
- [helmService.js:1-117](file://backend/lib/helmService.js#L1-L117)
- [rfidStore.js:1-465](file://backend/lib/rfidStore.js#L1-L465)
- [helm.js:1-56](file://backend/models/helm.js#L1-L56)
- [scanLog.js:1-52](file://backend/models/scanLog.js#L1-L52)
- [20261205100000-create-helm-tables.js:1-127](file://backend/database/migrations/20261205100000-create-helm-tables.js#L1-L127)
- [helm.js:1-118](file://frontend/src/lib/helm.js#L1-L118)
- [api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [rfid.js:1-40](file://frontend/src/lib/rfid.js#L1-L40)
- [HelmRegisterForm.jsx:1-156](file://frontend/src/components/HelmRegisterForm.jsx#L1-L156)
- [HelmDataTab.jsx:1-556](file://frontend/src/components/HelmDataTab.jsx#L1-L556)
- [HelmResumeTab.jsx:1-324](file://frontend/src/components/HelmResumeTab.jsx#L1-L324)
- [HelmDataPage.jsx:1-48](file://frontend/src/pages/HelmDataPage.jsx#L1-L48)

## Core Components

### Helmet model and lifecycle

The helmet model stores the unique EPC, master data references, user registration context, and lifecycle timestamps. Its status enum defines the allowed lifecycle states: `terdaftar`, `finish_good`, and `keluar`.

| Field | Purpose | Lifecycle effect |
|---|---|---|
| `epc` | Unique RFID tag identifier | Must be unique across all helmets |
| `warnaId` | Reference to color master data | Required at registration |
| `varianId` | Reference to variant master data | Required at registration |
| `status` | Current production stage | Starts as `terdaftar`; transitions controlled by scan logic |
| `registeredBy` | User who created the registration | Optional audit field |
| `finishGoodAt` | Timestamp when finish good is recorded | Set only during finish good transition |
| `keluarAt` | Timestamp when the helmet leaves inventory | Set only during load-out transition |

**Section sources**
- [helm.js:1-56](file://backend/models/helm.js#L1-L56)
- [20261205100000-create-helm-tables.js:33-82](file://backend/database/migrations/20261205100000-create-helm-tables.js#L33-L82)

### Scan log model

The scan log records every scan attempt with its mode, result, explanation, optional helmet reference, and device identifier. It does not update an `updatedAt` timestamp because it is append-only.

| Field | Allowed values | Meaning |
|---|---|---|
| `mode` | `registrasi`, `finish_good`, `muat` | Recording mode active when the scan was processed |
| `hasil` | `diterima`, `ditolak`, `diabaikan` | Whether the scan was accepted, rejected, or ignored |
| `keterangan` | Free text | Human-readable reason from business rules |
| `helmId` | Nullable helmet ID | Present when the scan matched an existing helmet |
| `deviceId` | Free text | Optional ESP32 device identifier |

**Section sources**
- [scanLog.js:1-52](file://backend/models/scanLog.js#L1-L52)
- [20261205100000-create-helm-tables.js:83-119](file://backend/database/migrations/20261205100000-create-helm-tables.js#L83-L119)

### Backend service layer

The helmet service contains the business rules for finding helmets, summarizing results, moving between statuses, and processing scans. It reads the current record mode from the RFID store and writes both the database change and the scan log.

Key responsibilities:

- Find a helmet by EPC or primary key.
- Summarize helmet data for scan responses without exposing full model internals.
- Move a helmet status only if the current row still matches the expected previous state.
- Decide whether a scan should accept, reject, or ignore the tag based on mode and current status.
- Record the scan in `scan_log`.
- Update the last scan snapshot pushed to the frontend.

**Section sources**
- [helmService.js:1-117](file://backend/lib/helmService.js#L1-L117)

### RFID store and record mode

The RFID store holds in-memory telemetry, command state, device connection state, and the current recording mode. It is the single source of truth for which of the three recording modes is active.

Important behaviors:

- `RECORD_MODES` allows `registrasi`, `finish_good`, and `muat`.
- `setRecordMode` clears pending EPC, last scan, session scans, and dedupe windows so a new mode starts cleanly.
- `applyScanSession` updates the record mode and scan action in one request.
- `buildSnapshot` returns everything the frontend needs, including `recordMode`, `pendingEpc`, `lastScan`, and `sessionScans`.
- `handleTelemetry` converts MQTT payloads into accepted EPC events that can later be processed by the helmet service.

**Section sources**
- [rfidStore.js:1-465](file://backend/lib/rfidStore.js#L1-L465)

### Frontend label and API helpers

The frontend uses shared labels for mode, status, and scan result. These labels must stay consistent with backend enums and UI copy.

| Label group | Values | Used by |
|---|---|---|
| `MODE_LABELS` | `registrasi`, `finish_good`, `muat` | Scan logs and mode display |
| `STATUS_LABELS` | `terdaftar`, `finish_good`, `keluar` | Helmet table and filters |
| `RESULT_LABELS` | `diterima`, `diabaikan`, `ditolak` | Scan result badges |
| `formatTime` | Local Indonesian time string | All timestamp columns |

The API helper adds authentication headers, handles 401 redirects, and throws errors for non-success responses. The RFID helper provides snapshot polling, SSE connection, control commands, scan session requests, and statistics reset.

**Section sources**
- [helm.js:1-118](file://frontend/src/lib/helm.js#L1-L118)
- [api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [rfid.js:1-40](file://frontend/src/lib/rfid.js#L1-L40)

## Architecture Overview

The helmet CRUD flow combines REST endpoints, in-memory state, database persistence, and real-time event streaming.

```mermaid
sequenceDiagram
participant Operator as "Operator browser"
participant FrontendApi as "frontend/src/lib/api.js"
participant HelmRoute as "backend/routes/helm.js"
participant HelmService as "backend/lib/helmService.js"
participant Store as "backend/lib/rfidStore.js"
participant Database as "Sequelize + helm / scan_log"
Operator->>FrontendApi : POST /api/helm
FrontendApi->>HelmRoute : Request with EPC, warna_id, varian_id
HelmRoute->>HelmService : Create helmet
HelmService->>Database : Insert helm row
HelmService->>Store : Clear pending EPC
Store-->>HelmService : Pending cleared
HelmService-->>HelmRoute : Created helmet
HelmRoute-->>FrontendApi : 201 response
FrontendApi-->>Operator : Helmet data
Note over Operator,Database : Status changes happen through scan processing instead of direct PUT.
```

**Diagram sources**
- [helm.js:238-260](file://backend/routes/helm.js#L238-L260)
- [helmService.js:93-116](file://backend/lib/helmService.js#L93-L116)
- [rfidStore.js:109-129](file://backend/lib/rfidStore.js#L109-L129)
- [helm.js:1-56](file://backend/models/helm.js#L1-L56)
- [scanLog.js:1-52](file://backend/models/scanLog.js#L1-L52)

## Detailed Component Analysis

### Helmet creation

Helmet creation requires a validated EPC and valid master data IDs. The route validates input, creates the helmet, clears any pending EPC from the registration flow, and returns the created helmet with included color and variant names.

Validation rules:

- EPC must be a non-empty string after trimming and uppercasing.
- Maximum length is 64 characters.
- `warna_id` and `varian_id` must exist.
- Duplicate EPC returns a conflict error.

The frontend form collects color and variant selections and calls the same registration endpoint used by the scan-driven registration flow.

```mermaid
flowchart TD
Start(["POST /api/helm"]) --> ValidateEpc["Validate EPC"]
ValidateEpc --> ValidEpc{"EPC valid?"}
ValidEpc --> |No| ReturnError["Return 400"]
ValidEpc --> |Yes| LoadMaster["Load warna and varian"]
LoadMaster --> MasterValid{"Both exist?"}
MasterValid --> |No| ReturnError
MasterValid --> |Yes| CreateHelm["Create helmet row"]
CreateHelm --> ClearPending["Clear pending EPC"]
ClearPending --> Respond["Return 201 with helmet"]
ReturnError --> End(["End"])
Respond --> End
```

**Diagram sources**
- [helm.js:238-260](file://backend/routes/helm.js#L238-L260)
- [helm.js:33-52](file://backend/routes/helm.js#L33-L52)
- [HelmRegisterForm.jsx:29-50](file://frontend/src/components/HelmRegisterForm.jsx#L29-L50)

**Section sources**
- [helm.js:238-260](file://backend/routes/helm.js#L238-L260)
- [HelmRegisterForm.jsx:1-156](file://frontend/src/components/HelmRegisterForm.jsx#L1-L156)

### Helmet update

Update supports changing color, variant, and optionally EPC. The route finds the helmet by parsed integer ID, validates master data, applies optional EPC correction, and persists changes.

Rules:

- Route parameter `id` must be a safe positive integer.
- Color and variant IDs are required.
- EPC is optional; when present, it follows the same validation as creation.
- Duplicate EPC returns a conflict error.
- Missing helmet returns 404.

The data tab renders inline editing for these fields and refreshes the list after a successful save.

**Section sources**
- [helm.js:262-302](file://backend/routes/helm.js#L262-L302)
- [HelmDataTab.jsx:142-162](file://frontend/src/components/HelmDataTab.jsx#L142-L162)

### Helmet deletion

Deletion removes a helmet by ID after validating the route parameter and existence. It returns a minimal success payload containing the deleted ID.

Behavior:

- Invalid ID returns 400.
- Missing helmet returns 404.
- Successful deletion returns `{ status: 'ok', data: { id } }`.
- Errors are converted through the shared error helper.

The frontend shows a confirmation dialog before calling delete and reloads the list afterward.

**Section sources**
- [helm.js:304-324](file://backend/routes/helm.js#L304-L324)
- [HelmDataTab.jsx:170-183](file://frontend/src/components/HelmDataTab.jsx#L170-L183)

### Scan-driven status transitions

Status transitions are not exposed as direct PATCH endpoints. Instead, they are driven by the current record mode and the scanned EPC. The service enforces state machine rules and prevents concurrent duplicate updates by checking the previous status during the update.

Transition rules:

| Mode | Current status | Result | Explanation |
|---|---|---|---|
| `registrasi` | No helmet found | `diterima` | New tag; frontend must complete color and variant registration |
| `registrasi` | Helmet already exists | `ditolak` | Tag already registered |
| `finish_good` | Not registered | `ditolak` | Tag not yet registered |
| `finish_good` | Already `finish_good` | `diabaikan` | Already recorded |
| `finish_good` | `keluar` | `ditolak` | Helmet already left |
| `finish_good` | `terdaftar` | `diterima` | Transition to `finish_good` |
| `muat` | `keluar` | `diabaikan` | Already recorded as leaving |
| `muat` | `terdaftar` | `ditolak` | Finish good missing |
| `muat` | `finish_good` | `diterima` | Transition to `keluar` |

```mermaid
flowchart TD
Scan(["processScan(epc, deviceId)"]) --> HasMode{"Record mode set?"}
HasMode --> |No| RejectNoMode["Reject: mode belum dipilih"]
HasMode --> |Yes| FindHelm["Find helmet by EPC"]
FindHelm --> ModeCheck{"Which mode?"}
ModeCheck --> |registrasi| RegistrasiCheck{"Helmet exists?"}
RegistrasiCheck --> |Yes| RejectRegistered["Ditolak: tag sudah terdaftar"]
RegistrasiCheck --> |No| AcceptNew["Diterima: lengkapi warna dan varian"]
ModeCheck --> |finish_good| FinishGoodCheck{"Helmet exists?"}
FinishGoodCheck --> |No| RejectUnregistered["Ditolak: tag belum teregistrasi"]
FinishGoodCheck --> |Yes| FinishGoodState{"Current status"}
FinishGoodState --> |finish_good| IgnoreAlready["Diabaikan: sudah tercatat finish good"]
FinishGoodState --> |keluar| RejectLeft["Ditolak: helm sudah keluar"]
FinishGoodState --> |terdaftar| MoveFinishGood["Move to finish_good"]
ModeCheck --> |muat| MuatState{"Current status"}
MuatState --> |keluar| IgnoreLeft["Diabaikan: sudah tercatat keluar"]
MuatState --> |terdaftar| RejectNotFinished["Ditolak: helm belum finish good"]
MuatState --> |finish_good| MoveLeave["Move to keluar"]
MoveFinishGood --> LogScan["Write scan_log"]
AcceptNew --> LogScan
RejectRegistered --> LogScan
RejectUnregistered --> LogScan
IgnoreAlready --> LogScan
RejectLeft --> LogScan
IgnoreLeft --> LogScan
RejectNotFinished --> LogScan
MoveLeave --> LogScan
LogScan --> LastScan["Update lastScan snapshot"]
RejectNoMode --> LastScan
```

**Diagram sources**
- [helmService.js:33-116](file://backend/lib/helmService.js#L33-L116)
- [scanLog.js:1-52](file://backend/models/scanLog.js#L1-L52)

**Section sources**
- [helmService.js:1-117](file://backend/lib/helmService.js#L1-L117)
- [scanLog.js:1-52](file://backend/models/scanLog.js#L1-L52)

### Registration flow with pending EPC

When a new tag is scanned in registration mode, the backend accepts the scan but does not create a helmet immediately. Instead, it stores the pending EPC and pushes a snapshot to the frontend. The registration form appears when `pendingEpc` is present.

Flow:

1. Frontend sets record mode to `registrasi`.
2. Device sends EPC through MQTT.
3. Backend accepts the scan and stores `pendingEpc`.
4. Frontend receives snapshot with `pendingEpc`.
5. Operator selects color and variant.
6. Frontend calls `POST /api/helm`.
7. Backend creates the helmet and clears the pending EPC.

```mermaid
sequenceDiagram
participant Operator as "Operator"
participant Page as "Registration page"
participant Store as "rfidStore.js"
participant Service as "helmService.js"
participant Form as "HelmRegisterForm.jsx"
participant Route as "routes/helm.js"
Operator->>Store : Set record mode registrasi
Store-->>Page : Snapshot with recordMode
Operator->>Device : Scan empty tag
Device->>Store : MQTT payload
Store->>Service : processScan(epc)
Service->>Store : setPendingEpc(epc)
Store-->>Page : Snapshot with pendingEpc
Page->>Form : Render registration form
Form->>Route : POST /api/helm
Route->>Store : clearPendingEpc(epc)
Route-->>Form : Created helmet
Form-->>Operator : Success message
```

**Diagram sources**
- [helmService.js:44-55](file://backend/lib/helmService.js#L44-L55)
- [rfidStore.js:109-129](file://backend/lib/rfidStore.js#L109-L129)
- [HelmRegisterForm.jsx:16-50](file://frontend/src/components/HelmRegisterForm.jsx#L16-L50)

**Section sources**
- [helmService.js:44-55](file://backend/lib/helmService.js#L44-L55)
- [rfidStore.js:109-129](file://backend/lib/rfidStore.js#L109-L129)
- [HelmRegisterForm.jsx:1-156](file://frontend/src/components/HelmRegisterForm.jsx#L1-L156)

### Frontend data view and scan log

The data tab loads summary counts, helmet rows, and recent scan logs. It also supports creating, editing, filtering, and deleting helmets. Scan logs show time, mode label, EPC, result badge, and explanation.

Responsibilities:

- Fetch summary, helmet list, and scan log together.
- Refresh when `lastScan.time` changes.
- Display mode and result labels using shared constants.
- Format timestamps with local Indonesian time.
- Provide inline edit and delete actions.

**Section sources**
- [HelmDataTab.jsx:1-556](file://frontend/src/components/HelmDataTab.jsx#L1-L556)
- [helm.js:63-100](file://frontend/src/lib/helm.js#L63-L100)

### Product resume view

The resume tab aggregates helmet counts per color and variant combination. It includes total, registered, finish good, and leaving counts, plus a composition bar. It supports search, status filter, and column visibility toggling.

Key behavior:

- Loads all colors and variants even if no helmet exists.
- Aggregates counts by `warnaId`, `varianId`, and `status`.
- Sorts by total descending, then name.
- Refreshes when scan results change.

**Section sources**
- [HelmResumeTab.jsx:1-324](file://frontend/src/components/HelmResumeTab.jsx#L1-L324)
- [helm.js:109-168](file://backend/routes/helm.js#L109-L168)

### Target operator page structure

The project author has defined a target structure where scanning is split into three operator pages:

| Target route | Fixed mode | Scan action | Purpose |
|---|---|---|---|
| `/pemindaian/registrasi` | `registrasi` | `single` | Register a new tag |
| `/pemindaian/finish-good` | `finish_good` | `multi` | Record finish good |
| `/pemindaian/muat` | `muat` | `multi` | Record load out |

These routes are not yet implemented in the analyzed files. They are described here as the intended separation of concerns. The business rules remain in `helmService.js`, and the active mode remains in `rfidStore.js`.

The operator page should:

- Call `POST /api/rfid/mode` once when entering the page.
- Use one Pindai button that triggers the correct scan action.
- Show EPC, color, variant, helmet status, result, and time.
- Avoid device metrics, IP, RSSI, PC counter, and broker status.
- Keep manual control and statistics reset on the device list page.

**Section sources**
- [rfidStore.js:43-107](file://backend/lib/rfidStore.js#L43-L107)
- [rfid.js:122-133](file://backend/routes/rfid.js#L122-L133)
- [helm.js:3-31](file://frontend/src/lib/helm.js#L3-L31)

## Dependency Analysis

The following diagram shows how frontend components depend on library modules, which in turn call backend routes and services.

```mermaid
graph LR
RegisterForm["HelmRegisterForm.jsx"] --> HelmLib["frontend/src/lib/helm.js"]
DataTab["HelmDataTab.jsx"] --> HelmLib
DataTab --> RfidLib["frontend/src/lib/rfid.js"]
ResumeTab["HelmResumeTab.jsx"] --> HelmLib
HelmLib --> Api["frontend/src/lib/api.js"]
RfidLib --> Api
Api --> HelmRoute["backend/routes/helm.js"]
Api --> RfidRoute["backend/routes/rfid.js"]
HelmRoute --> HelmService["backend/lib/helmService.js"]
HelmRoute --> HelmModel["backend/models/helm.js"]
HelmRoute --> ScanLogModel["backend/models/scanLog.js"]
RfidRoute --> RfidStore["backend/lib/rfidStore.js"]
HelmService --> RfidStore
HelmService --> HelmModel
HelmService --> ScanLogModel
```

**Diagram sources**
- [HelmRegisterForm.jsx:1-156](file://frontend/src/components/HelmRegisterForm.jsx#L1-L156)
- [HelmDataTab.jsx:1-556](file://frontend/src/components/HelmDataTab.jsx#L1-L556)
- [HelmResumeTab.jsx:1-324](file://frontend/src/components/HelmResumeTab.jsx#L1-L324)
- [helm.js:1-118](file://frontend/src/lib/helm.js#L1-L118)
- [rfid.js:1-40](file://frontend/src/lib/rfid.js#L1-L40)
- [api.js:1-37](file://frontend/src/lib/api.js#L1-L37)
- [helm.js:1-327](file://backend/routes/helm.js#L1-L327)
- [rfid.js:1-142](file://backend/routes/rfid.js#L1-L142)
- [helmService.js:1-117](file://backend/lib/helmService.js#L1-L117)
- [rfidStore.js:1-465](file://backend/lib/rfidStore.js#L1-L465)
- [helm.js:1-56](file://backend/models/helm.js#L1-L56)
- [scanLog.js:1-52](file://backend/models/scanLog.js#L1-L52)

**Section sources**
- [helm.js:1-327](file://backend/routes/helm.js#L1-L327)
- [rfid.js:1-142](file://backend/routes/rfid.js#L1-L142)
- [helmService.js:1-117](file://backend/lib/helmService.js#L1-L117)
- [rfidStore.js:1-465](file://backend/lib/rfidStore.js#L1-L465)

## Performance Considerations

Several design choices affect performance and correctness:

- Helmet status updates use a conditional update that checks the previous status. This reduces race conditions when two frames arrive simultaneously.
- The server-side deduplication window avoids counting repeated tags within a configured interval.
- The tag index is bounded by a maximum tracked count, preventing unbounded memory growth.
- Session scans keep only a limited number of recent entries.
- Activity history is capped to a small array.
- Summary queries group by status and compute daily totals using SQL aggregation.
- Trend queries group by date and return a fixed number of days.
- Frontend lists use skeleton placeholders only on first load to avoid flicker during scan-triggered refresh.

Recommended operational considerations:

- Monitor `dedupeWindowMs`, `MAX_TRACKED_TAGS`, `MAX_ACTIVITIES`, and `MAX_SESSION_SCANS` when tuning high-volume scanning.
- Keep `hari` within the validated range for trend queries.
- Limit helmet list size through the existing `limit` parameter.
- Use SSE for live scan feedback instead of heavy polling.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

Common issues and their likely causes:

| Symptom | Likely cause | Where to check |
|---|---|---|
| Scan rejected because no mode is selected | Record mode not set | `rfidStore.js` record mode and `POST /api/rfid/mode` |
| Registration rejected as already registered | EPC already exists | `helm.js` duplicate handling |
| Finish good rejected because helmet already left | Status is `keluar` | `helmService.js` finish good branch |
| Load rejected because helmet not finished | Status is `terdaftar` | `helmService.js` muat branch |
| Update fails with duplicate EPC | Another helmet uses the same EPC | `helm.js` PATCH handler |
| Frontend redirects to login | Token expired or invalid | `api.js` unauthorized handler |
| Scan log shows `diabaikan` | Tag already recorded in that mode | `helmService.js` ignore branches |
| SSE stops updating | Client disconnected or malformed frame | `rfid.js` SSE client and backend broadcast |

Error handling patterns:

- Routes wrap database calls in try/catch and convert errors through `failFromError`.
- Input validation returns 400 with descriptive messages.
- Missing resources return 404.
- Duplicate EPC returns conflict information.
- Frontend throws errors for non-ok responses and redirects on 401.

**Section sources**
- [helm.js:54-75](file://backend/routes/helm.js#L54-L75)
- [helm.js:238-324](file://backend/routes/helm.js#L238-L324)
- [helmService.js:33-116](file://backend/lib/helmService.js#L33-L116)
- [rfidStore.js:88-129](file://backend/lib/rfidStore.js#L88-L129)
- [api.js:1-37](file://frontend/src/lib/api.js#L1-L37)

## Conclusion

Helmet CRUD operations in this repository combine explicit REST endpoints for registration, update, and deletion with scan-driven state transitions for finish good and load out. The helmet model tracks lifecycle state, while the scan log provides an auditable record of every scan attempt.

The current implementation keeps scanning in one backend record mode and exposes it through `/api/rfid`. The frontend displays registration forms, helmet data, product resumes, and scan logs. The planned operator page split is a frontend routing and UX improvement; the backend business rules and in-memory record mode remain the authoritative source for registration, finish good, and loading behavior.

For future work, prioritize:

- Implementing the three operator pages with fixed modes.
- Ensuring each page calls `POST /api/rfid/mode` once.
- Using `POST /api/rfid/scan` with the correct single or multi action.
- Keeping device diagnostics on the device list page.
- Preserving label consistency between backend enums and frontend label maps.

[No sources needed since this section summarizes without analyzing specific files]