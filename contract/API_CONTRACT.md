# API Contract — Program & Policy Evidence Management Platform

> **This file is the single source of truth for the FE↔BE interface.**
> Both the ASP.NET Core 8 Web API backend and the React + Vite + JS frontend
> MUST read this document before generating any code. Any field name, path,
> status code, or enum value not listed here is a bug.

---

## 1. Global Conventions

| Convention | Value |
|---|---|
| **Base path (business routes)** | `/api/v1` |
| **Health path** | `/api/health` (NOT under `/api/v1`) |
| **Trailing slashes** | **None** — no route ends with `/` |
| **JSON field casing** | `camelCase` (ASP.NET Core System.Text.Json default) |
| **Pagination shape** | Body wrapper `{ "items": [...], "total": number, "page": number, "pageSize": number }` |
| **Page index base** | **1-based** (`page` starts at 1) |
| **Max page size** | `100` — the backend rejects any `pageSize > 100` with `400` |
| **Default page size** | `20` |
| **Auth transport** | `Authorization: Bearer <token>` header |
| **Token storage key** | `authToken` in `localStorage` |
| **Error body** | `{ "error": string, "message": string, "details": object \| null }` |
| **Date format** | ISO 8601 strings (`"2025-06-15T00:00:00Z"`) |

---

## 2. Environment Variable Contract

### 2.1 Frontend (`frontend/.env` / `frontend/.env.example`)

| Variable | Dev value | Prod value | Notes |
|---|---|---|---|
| `VITE_API_URL` | `http://localhost:5000` | `''` (empty string — same-origin) | The ORIGIN only; `/api/v1` is in the request path, never in this base. |

**Fallback in code (mandatory):**

```js
const BASE_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:5000');
```

### 2.2 Backend (`backend/.env.example` / `appsettings.json`)

| `.env.example` key | `appsettings.json` path | Dev default | Secret? |
|---|---|---|---|
| `Jwt__Secret` | `Jwt:Secret` | *(in gitignored `appsettings.Development.json` only — 32+ chars)* | **Yes** |
| `Jwt__Issuer` | `Jwt:Issuer` | `EvidencePlatformAPI` | No |
| `Jwt__Audience` | `Jwt:Audience` | `EvidencePlatformClient` | No |
| `Jwt__ExpiresMinutes` | `Jwt:ExpiresMinutes` | `60` | No |
| `MongoDB__ConnectionString` | `MongoDB:ConnectionString` | *(in gitignored `appsettings.Development.json`)* | **Yes** |
| `MongoDB__DatabaseName` | `MongoDB:DatabaseName` | `evidence_platform` | No |
| `Cors__AllowedOrigins` | `Cors:AllowedOrigins` | `http://localhost:5173` | No |

> **1:1 parity rule:** every key in `.env.example` maps to a real `appsettings.json`
> section, and vice-versa (framework-only keys like `Logging` are exempt).

---

## 3. Authentication Contract

| Rule | Detail |
|---|---|
| **Token format** | Signed JWT, HS256, real signature |
| **Signing secret** | Read from `Jwt:Secret` — the SAME value signs and verifies; ≥ 32 characters |
| **Issuer / Audience** | `Jwt:Issuer` / `Jwt:Audience` — identical on both sign and validate |
| **Token endpoint** | `POST /api/v1/auth/login` — the backend MUST issue tokens |
| **Frontend rule** | The frontend NEVER mints, fabricates, or hand-encodes tokens |
| **Storage** | `localStorage.setItem('authToken', token)` |
| **Transport** | `Authorization: Bearer <token>` on every authenticated request |
| **Password hashing** | BCrypt — never store or compare plaintext |
| **401 handling** | A global interceptor clears the token and redirects to `/login` on `401`, EXCEPT when the failing request is to `/api/v1/auth/login` or `/api/v1/auth/register` (surface inline error instead) |

### 3.1 RBAC Roles

| Role | Description |
|---|---|
| `Admin` | Full access to all resources, audit logs, and user management |
| `Manager` | Create/edit programs, policies, evidence; validate evidence |
| `Reviewer` | Review and resolve exceptions; upload evidence |
| `Viewer` | Read-only access to all resources |

### 3.2 Seed Data (dev defaults)

| Email | Password | Role |
|---|---|---|
| `admin@example.com` | `Admin123!` | `Admin` |

> The login page MUST show demo credential hints that match these values exactly.

---

## 4. CORS Contract

- Backend registers a named CORS policy reading allowed origins from `Cors:AllowedOrigins`.
- Dev default: `http://localhost:5173` (Vite's actual dev-server port).
- Middleware order: `UseCors` → `UseAuthentication` → `UseAuthorization` → endpoint mapping.
- In production (co-hosted behind ALB), the SPA is same-origin — CORS is not exercised.
- `Cors__AllowedOrigins` is `required=false` at deploy.

---

## 5. Endpoint Reference

### 5.1 Health

| Method | Path | Auth | Response |
|---|---|---|---|
| `GET` | `/api/health` | Public | `200` — `{ "status": "healthy" }` |

> This is the ONLY route outside `/api/v1`. It is the ALB/Docker liveness probe target.

---

### 5.2 Auth

#### `POST /api/v1/auth/login`

- **Auth:** Public (`[AllowAnonymous]`)
- **Request body:**
  ```json
  {
    "email": "admin@example.com",
    "password": "Admin123!"
  }
  ```
- **Success response:** `200`
  ```json
  {
    "token": "<signed-jwt>",
    "user": {
      "id": "string",
      "email": "string",
      "fullName": "string",
      "role": "string"
    }
  }
  ```
- **Error:** `401` — `{ "error": "Unauthorized", "message": "Invalid email or password", "details": null }`

#### `POST /api/v1/auth/register`

- **Auth:** Public (`[AllowAnonymous]`)
- **Request body:**
  ```json
  {
    "email": "string",
    "password": "string (min 6 chars)",
    "fullName": "string",
    "role": "Admin | Manager | Reviewer | Viewer"
  }
  ```
- **Success response:** `201`
  ```json
  {
    "token": "<signed-jwt>",
    "user": {
      "id": "string",
      "email": "string",
      "fullName": "string",
      "role": "string"
    }
  }
  ```
- **Error:** `409` — `{ "error": "Conflict", "message": "Email already registered", "details": null }`

#### `GET /api/v1/auth/me`

- **Auth:** Required (any role)
- **Success response:** `200`
  ```json
  {
    "id": "string",
    "email": "string",
    "fullName": "string",
    "role": "string"
  }
  ```

---

### 5.3 Programs

#### `GET /api/v1/programs`

- **Auth:** Required (any role)
- **Query params:** `page` (int, default 1), `pageSize` (int, default 20, max 100), `search` (string, optional)
- **Success response:** `200`
  ```json
  {
    "items": [ProgramResponse],
    "total": 42,
    "page": 1,
    "pageSize": 20
  }
  ```

#### `POST /api/v1/programs`

- **Auth:** `Admin`, `Manager`
- **Request body:**
  ```json
  {
    "name": "string",
    "description": "string",
    "startDate": "2025-01-01T00:00:00Z",
    "endDate": "2025-12-31T00:00:00Z",
    "owner": "string",
    "tags": ["string"]
  }
  ```
- **Success response:** `201` — `ProgramResponse`
- **Error:** `400` — validation errors

#### `GET /api/v1/programs/{id}`

- **Auth:** Required (any role)
- **Path param:** `id` (string — MongoDB ObjectId as string)
- **Success response:** `200` — `ProgramResponse`
- **Error:** `404` — `{ "error": "NotFound", "message": "Program not found", "details": null }`

#### `PUT /api/v1/programs/{id}`

- **Auth:** `Admin`, `Manager`
- **Path param:** `id` (string)
- **Request body:** Same as `POST /api/v1/programs`
- **Success response:** `200` — `ProgramResponse`
- **Error:** `404`

#### `GET /api/v1/programs/{id}/versions`

- **Auth:** Required (any role)
- **Path param:** `id` (string)
- **Success response:** `200` — `VersionHistoryResponse[]` (array, not paginated)

---

### 5.4 Policies

#### `GET /api/v1/policies`

- **Auth:** Required (any role)
- **Query params:** `page` (int, default 1), `pageSize` (int, default 20, max 100), `search` (string, optional)
- **Success response:** `200`
  ```json
  {
    "items": [PolicyResponse],
    "total": 15,
    "page": 1,
    "pageSize": 20
  }
  ```

#### `POST /api/v1/policies`

- **Auth:** `Admin`, `Manager`
- **Request body:**
  ```json
  {
    "name": "string",
    "description": "string",
    "effectiveDate": "2025-01-01T00:00:00Z",
    "expiryDate": "2025-12-31T00:00:00Z",
    "owner": "string",
    "tags": ["string"]
  }
  ```
- **Success response:** `201` — `PolicyResponse`
- **Error:** `400` — validation errors

#### `GET /api/v1/policies/{id}`

- **Auth:** Required (any role)
- **Path param:** `id` (string)
- **Success response:** `200` — `PolicyResponse`
- **Error:** `404`

#### `PUT /api/v1/policies/{id}`

- **Auth:** `Admin`, `Manager`
- **Path param:** `id` (string)
- **Request body:** Same as `POST /api/v1/policies`
- **Success response:** `200` — `PolicyResponse`
- **Error:** `404`

#### `GET /api/v1/policies/{id}/versions`

- **Auth:** Required (any role)
- **Path param:** `id` (string)
- **Success response:** `200` — `VersionHistoryResponse[]` (array, not paginated)

---

### 5.5 Evidence

#### `GET /api/v1/evidence`

- **Auth:** Required (any role)
- **Query params:** `page`, `pageSize`, `search` (string, optional), `status` (EvidenceStatus, optional), `programId` (string, optional), `policyId` (string, optional)
- **Success response:** `200`
  ```json
  {
    "items": [EvidenceResponse],
    "total": 100,
    "page": 1,
    "pageSize": 20
  }
  ```

#### `POST /api/v1/evidence/upload`

- **Auth:** `Admin`, `Manager`, `Reviewer`
- **Content-Type:** `multipart/form-data`
- **Form fields:**
  - `file` — the evidence file (CSV/Excel)
  - `programId` — string
  - `policyId` — string
- **Success response:** `201` — `EvidenceResponse`
- **Error:** `400` — invalid file or missing fields; `409` — duplicate file (same hash)

#### `GET /api/v1/evidence/{id}`

- **Auth:** Required (any role)
- **Path param:** `id` (string)
- **Success response:** `200` — `EvidenceResponse` (includes `validationResult` and `exceptions`)
- **Error:** `404`

#### `POST /api/v1/evidence/{id}/validate`

- **Auth:** `Admin`, `Manager`
- **Path param:** `id` (string)
- **Success response:** `200` — `ValidationResultResponse`
- **Error:** `404`

---

### 5.6 Exceptions

#### `GET /api/v1/exceptions`

- **Auth:** Required (any role)
- **Query params:** `page`, `pageSize`, `status` (ExceptionStatus, optional), `severity` (ExceptionSeverity, optional)
- **Success response:** `200`
  ```json
  {
    "items": [ExceptionResponse],
    "total": 8,
    "page": 1,
    "pageSize": 20
  }
  ```

#### `POST /api/v1/exceptions/{id}/resolve`

- **Auth:** `Admin`, `Reviewer`
- **Path param:** `id` (string)
- **Request body:**
  ```json
  {
    "action": "Approved | Overridden | Rejected",
    "justification": "string"
  }
  ```
- **Success response:** `200` — `ExceptionResponse`
- **Error:** `404`; `400` — invalid action value

---

### 5.7 Dashboard

#### `GET /api/v1/dashboard/analytics`

- **Auth:** Required (any role)
- **Success response:** `200`
  ```json
  {
    "evidenceStatusCounts": {
      "uploaded": 50,
      "validated": 30,
      "failed": 5
    },
    "exceptionRateCounts": {
      "low": 10,
      "medium": 5,
      "high": 2
    },
    "recentActivity": [AuditLogResponse],
    "totalPrograms": 12,
    "totalPolicies": 8,
    "totalEvidence": 85,
    "pendingExceptions": 3
  }
  ```

---

### 5.8 Notifications

#### `GET /api/v1/notifications`

- **Auth:** Required (any role — scoped to the authenticated user)
- **Query params:** `page`, `pageSize`, `read` (boolean, optional — filter by read status)
- **Success response:** `200`
  ```json
  {
    "items": [NotificationResponse],
    "total": 25,
    "page": 1,
    "pageSize": 20
  }
  ```

#### `POST /api/v1/notifications/mark-read`

- **Auth:** Required (any role)
- **Request body:**
  ```json
  {
    "ids": ["string"]
  }
  ```
- **Success response:** `204 No Content` (empty body)

#### `GET /api/v1/notifications/unread-count`

- **Auth:** Required (any role)
- **Success response:** `200`
  ```json
  {
    "count": 5
  }
  ```

---

### 5.9 Export

#### `POST /api/v1/export`

- **Auth:** Required (any role)
- **Request body:**
  ```json
  {
    "entity": "programs | policies | evidence | exceptions",
    "format": "csv | json",
    "filters": {}
  }
  ```
- **Success response:** `201` — `ExportJobResponse`

#### `GET /api/v1/export`

- **Auth:** Required (any role — scoped to the authenticated user)
- **Query params:** `page`, `pageSize`
- **Success response:** `200`
  ```json
  {
    "items": [ExportJobResponse],
    "total": 3,
    "page": 1,
    "pageSize": 20
  }
  ```

#### `GET /api/v1/export/download/{jobId}`

- **Auth:** Required (any role — must own the job)
- **Path param:** `jobId` (string)
- **Success response:** `200` — binary file stream with `Content-Disposition: attachment; filename="..."` header
- **Error:** `404` — job not found or not completed; `403` — not the job owner

---

### 5.10 Audit Logs

#### `GET /api/v1/auditlogs`

- **Auth:** `Admin` only
- **Query params:** `page`, `pageSize`, `userId` (string, optional), `action` (string, optional), `startDate` (ISO 8601, optional), `endDate` (ISO 8601, optional)
- **Success response:** `200`
  ```json
  {
    "items": [AuditLogResponse],
    "total": 200,
    "page": 1,
    "pageSize": 20
  }
  ```

---

## 6. Response Models

> **These field names are the contract.** Both tiers MUST use these exact names and casing.

### `ProgramResponse`

```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "startDate": "2025-01-01T00:00:00Z",
  "endDate": "2025-12-31T00:00:00Z",
  "owner": "string",
  "tags": ["string"],
  "version": 1,
  "status": "string",
  "createdAt": "2025-01-01T00:00:00Z",
  "updatedAt": "2025-01-15T00:00:00Z"
}
```

### `PolicyResponse`

```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "effectiveDate": "2025-01-01T00:00:00Z",
  "expiryDate": "2025-12-31T00:00:00Z",
  "owner": "string",
  "tags": ["string"],
  "version": 1,
  "status": "string",
  "createdAt": "2025-01-01T00:00:00Z",
  "updatedAt": "2025-01-15T00:00:00Z"
}
```

### `EvidenceResponse`

```json
{
  "id": "string",
  "programId": "string",
  "policyId": "string",
  "fileName": "string",
  "fileHash": "string",
  "uploadedBy": "string",
  "uploadedAt": "2025-06-01T00:00:00Z",
  "status": "Uploaded | Validated | Failed",
  "preview": "string | null",
  "validationResult": "ValidationResultResponse | null",
  "exceptions": ["ExceptionResponse"],
  "version": 1
}
```

### `ValidationResultResponse`

```json
{
  "id": "string",
  "evidenceId": "string",
  "score": 85.5,
  "exceptions": ["ExceptionResponse"],
  "validatedBy": "string",
  "validatedAt": "2025-06-02T00:00:00Z"
}
```

### `ExceptionResponse`

```json
{
  "id": "string",
  "evidenceId": "string",
  "reason": "string",
  "severity": "Low | Medium | High",
  "status": "Open | Approved | Overridden | Rejected",
  "justification": "string | null",
  "resolvedBy": "string | null",
  "resolvedAt": "2025-06-03T00:00:00Z | null",
  "createdAt": "2025-06-01T00:00:00Z"
}
```

### `AuditLogResponse`

```json
{
  "id": "string",
  "userId": "string",
  "action": "string",
  "entityType": "string",
  "entityId": "string",
  "timestamp": "2025-06-01T12:00:00Z",
  "details": {}
}
```

### `NotificationResponse`

```json
{
  "id": "string",
  "userId": "string",
  "title": "string",
  "message": "string",
  "createdAt": "2025-06-01T12:00:00Z",
  "read": false
}
```

### `ExportJobResponse`

```json
{
  "id": "string",
  "userId": "string",
  "entity": "programs | policies | evidence | exceptions",
  "filters": {},
  "format": "csv | json",
  "status": "Pending | Processing | Completed | Failed",
  "createdAt": "2025-06-01T12:00:00Z",
  "downloadUrl": "string | null"
}
```

### `UserResponse`

```json
{
  "id": "string",
  "email": "string",
  "fullName": "string",
  "role": "string"
}
```

### `VersionHistoryResponse`

```json
{
  "id": "string",
  "entityType": "string",
  "entityId": "string",
  "version": 1,
  "changes": {},
  "changedBy": "string",
  "changedAt": "2025-06-01T12:00:00Z"
}
```

---

## 7. Enums

> **Use these exact string values on both sides.** The backend serializes enums as strings
> via `JsonStringEnumConverter`. The frontend compares against these literal values.

### `EvidenceStatus`

| Value |
|---|
| `Uploaded` |
| `Validated` |
| `Failed` |

### `ExceptionSeverity`

| Value |
|---|
| `Low` |
| `Medium` |
| `High` |

### `ExceptionStatus`

| Value |
|---|
| `Open` |
| `Approved` |
| `Overridden` |
| `Rejected` |

### `ExportJobStatus`

| Value |
|---|
| `Pending` |
| `Processing` |
| `Completed` |
| `Failed` |

### `UserRole`

| Value |
|---|
| `Admin` |
| `Manager` |
| `Reviewer` |
| `Viewer` |

---

## 8. Error Response Contract

All error responses use this shape:

```json
{
  "error": "string (error category, e.g. 'NotFound', 'Unauthorized', 'BadRequest', 'Conflict')",
  "message": "string (human-readable description)",
  "details": "object | null (validation errors or additional context)"
}
```

### Standard Status Codes

| Scenario | Status Code | `error` value |
|---|---|---|
| Bad login credentials | `401` | `Unauthorized` |
| Missing/expired token | `401` | `Unauthorized` |
| Insufficient role | `403` | `Forbidden` |
| Resource not found | `404` | `NotFound` |
| Duplicate resource | `409` | `Conflict` |
| Validation failure | `400` | `BadRequest` |
| Server error | `500` | `InternalServerError` |

---

## 9. Pagination Contract

### Request

All paginated endpoints accept these query parameters:

| Param | Type | Default | Constraints |
|---|---|---|---|
| `page` | int | `1` | ≥ 1 |
| `pageSize` | int | `20` | ≥ 1, ≤ 100 |

### Response Wrapper

```json
{
  "items": [],
  "total": 0,
  "page": 1,
  "pageSize": 20
}
```

- `items` — the page of results
- `total` — the total count of matching records (for computing total pages)
- `page` — the current 1-based page number (echoed back)
- `pageSize` — the actual page size used (echoed back)

> The frontend computes `totalPages = Math.ceil(total / pageSize)`.

---

## 10. Deployment Routing (ALB `/api` Split)

| Path pattern | Target |
|---|---|
| `/api/*` | Backend container (path preserved, no strip) |
| Everything else | Frontend container (nginx, SPA fallback) |

- The backend's health probe path is `/api/health`.
- The frontend's production `VITE_API_URL` is `''` (empty — same-origin), so all `/api/v1/...` calls go to the app's own origin and the ALB routes them to the backend.
- The frontend MUST NOT set `VITE_API_URL` to `/api` — the path builder already prepends `/api/v1`, so that would double to `/api/api/v1/...` → 404.

---

## 11. Endpoint Summary Table

| Method | Path | Auth | Roles |
|---|---|---|---|
| `GET` | `/api/health` | Public | — |
| `POST` | `/api/v1/auth/login` | Public | — |
| `POST` | `/api/v1/auth/register` | Public | — |
| `GET` | `/api/v1/auth/me` | Required | Any |
| `GET` | `/api/v1/programs` | Required | Any |
| `POST` | `/api/v1/programs` | Required | Admin, Manager |
| `GET` | `/api/v1/programs/{id}` | Required | Any |
| `PUT` | `/api/v1/programs/{id}` | Required | Admin, Manager |
| `GET` | `/api/v1/programs/{id}/versions` | Required | Any |
| `GET` | `/api/v1/policies` | Required | Any |
| `POST` | `/api/v1/policies` | Required | Admin, Manager |
| `GET` | `/api/v1/policies/{id}` | Required | Any |
| `PUT` | `/api/v1/policies/{id}` | Required | Admin, Manager |
| `GET` | `/api/v1/policies/{id}/versions` | Required | Any |
| `GET` | `/api/v1/evidence` | Required | Any |
| `POST` | `/api/v1/evidence/upload` | Required | Admin, Manager, Reviewer |
| `GET` | `/api/v1/evidence/{id}` | Required | Any |
| `POST` | `/api/v1/evidence/{id}/validate` | Required | Admin, Manager |
| `GET` | `/api/v1/exceptions` | Required | Any |
| `POST` | `/api/v1/exceptions/{id}/resolve` | Required | Admin, Reviewer |
| `GET` | `/api/v1/dashboard/analytics` | Required | Any |
| `GET` | `/api/v1/notifications` | Required | Any |
| `POST` | `/api/v1/notifications/mark-read` | Required | Any |
| `GET` | `/api/v1/notifications/unread-count` | Required | Any |
| `POST` | `/api/v1/export` | Required | Any |
| `GET` | `/api/v1/export` | Required | Any |
| `GET` | `/api/v1/export/download/{jobId}` | Required | Any |
| `GET` | `/api/v1/auditlogs` | Required | Admin |

**Total: 28 endpoints** (1 health + 3 auth + 5 programs + 5 policies + 4 evidence + 2 exceptions + 1 dashboard + 3 notifications + 3 export + 1 audit logs)
