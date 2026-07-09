# User Management System

A full-stack CRUD application for managing users, built with a clean layered
architecture, real MySQL persistence, soft deletes, validation, and a modern
React UI.

## Live Demo

| Layer | URL |
|-------|-----|
| Frontend | https://requip-assignment.vercel.app |
| Backend API | https://requip-assignment.onrender.com |
| Health check | https://requip-assignment.onrender.com/health |

> The backend runs on Render's free tier, which sleeps after ~15 min of
> inactivity — the first request after idle may take 30–50s to cold-start.

## Tech Stack

**Backend:** TypeScript · Node.js · Express · MySQL (`mysql2`) · Joi · Winston · Jest
**Frontend:** React · Vite · TypeScript · Tailwind CSS · React Router · React Hook Form · Yup · Axios · react-hot-toast
**Database:** MySQL 8 (local or managed — Aiven, RDS, etc.)

## Features

- Full CRUD REST API with a standard response envelope
- **Controller → Service → Repository** layered architecture with dependency injection
- MySQL with UUID primary keys, indexes, and `InnoDB` / `utf8mb4`
- **Soft deletes** — rows are never physically removed (`is_deleted = TRUE`)
- Pagination, search (name / email / mobile), and sorting
- Joi validation (email, Indian mobile, Aadhaar, PAN, DOB) with field-level errors
- Security: `helmet`, CORS, rate limiting, `10kb` body cap, prepared statements
- TLS/SSL support for managed MySQL providers
- Winston logging (human-readable in dev, JSON in prod) with Morgan HTTP logs
- React UI: searchable/paginated table, create/edit form with validation, delete confirmation, toasts, loading skeletons, and empty states
- Unit tests (Jest) with **>70% coverage**

## Project Structure

```
user-management/
├── backend/
│   ├── src/
│   │   ├── config/        # database pool, migration, SSL
│   │   ├── controllers/   # HTTP layer
│   │   ├── services/      # business logic
│   │   ├── repositories/  # SQL (prepared statements)
│   │   ├── middleware/     # error + validation
│   │   ├── validators/    # Joi schemas
│   │   ├── models/        # routes
│   │   ├── types/         # domain types
│   │   ├── utils/         # logger, response helpers
│   │   ├── app.ts         # Express app
│   │   └── index.ts       # entrypoint
│   └── tests/unit/        # Jest tests
└── frontend/
    └── src/
        ├── components/    # UserTable, UserForm, Pagination, SearchBar, ConfirmDialog
        ├── pages/         # UsersPage, UserFormPage
        ├── services/      # Axios API client
        ├── hooks/         # useUsers
        └── types/         # shared types
```

## Prerequisites

- Node.js 18+ (tested on 22)
- A MySQL 8 server (local, or a managed instance)

## Getting Started (Local)

### 1. Backend

```bash
cd user-management/backend
npm install
cp .env.example .env         # then fill in your MySQL credentials
npm run migrate              # creates the database, users table, and indexes
npm run dev                  # starts the API (default http://localhost:5001)
```

Verify: `curl http://localhost:5001/health` → `{"status":"ok"}`

> **macOS note:** port 5000 is used by the AirPlay Receiver, so the backend
> defaults to **5001** locally. On Linux/Windows you can use 5000.

### 2. Frontend

```bash
cd user-management/frontend
npm install
cp .env.example .env         # set VITE_API_URL to your backend, e.g. http://localhost:5001/api
npm run dev                  # starts the UI on http://localhost:3000
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | API port | `5001` |
| `NODE_ENV` | `development` / `production` | `development` |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USER` | MySQL user | `root` |
| `DB_PASSWORD` | MySQL password | `your_password` |
| `DB_NAME` | Database name | `user_management` |
| `DB_SSL` | Enable TLS (managed DBs) | `false` |
| `DB_CA_CERT_PATH` | Path to CA PEM file (local) | `ca.pem` |
| `DB_CA_CERT` | Inline CA PEM (cloud, `\n`-escaped) | — |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window | `900000` |
| `RATE_LIMIT_MAX` | Max requests per window | `100` |
| `CORS_ORIGIN` | Allowed frontend origin (no trailing slash) | `http://localhost:3000` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base (must end with `/api`) | `http://localhost:5001/api` |

## API Reference

Base path: `/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/api/users` | Create a user |
| `GET` | `/api/users` | List users (paginated) |
| `GET` | `/api/users/:id` | Get a single user |
| `PATCH` | `/api/users/:id` | Partial update |
| `DELETE` | `/api/users/:id` | Soft delete |

### List query params

| Param | Default | Notes |
|-------|---------|-------|
| `page` | `1` | |
| `limit` | `10` | max `100` |
| `search` | — | matches name, email, primary mobile |
| `sortBy` | `created_at` | `name` \| `email` \| `created_at` \| `updated_at` |
| `sortOrder` | `DESC` | `ASC` \| `DESC` |

### Response envelopes

```jsonc
// Success
{ "success": true, "message": "...", "data": <T> }

// Error
{ "success": false, "message": "...", "errors": [ { "field": "...", "message": "..." } ] }

// Paginated (data field)
{ "data": [ ...users ], "pagination": { "page", "limit", "total", "totalPages", "hasNext", "hasPrev" } }
```

### Field validation rules

| Field | Rule |
|-------|------|
| `email` | valid email, lowercased |
| `primaryMobile` / `secondaryMobile` | `^(\+91)?[6-9]\d{9}$` |
| `aadhaar` | exactly 12 digits |
| `pan` | `^[A-Z]{5}[0-9]{4}[A-Z]{1}$` (uppercased) |
| `dateOfBirth` | ISO date in the past |

Required on create: `name`, `email`, `primaryMobile`. Update (`PATCH`) requires at least one field.

## Testing

```bash
cd user-management/backend
npm test                # run unit tests
npm run test:coverage   # run with coverage (threshold: 70%)
```

Covers the service layer (business logic, duplicate/not-found handling) and the
Joi validators.

## Deployment

The app deploys as three pieces: **MySQL** (Aiven), **backend** (Render), and
**frontend** (Vercel).

### Database — Aiven MySQL
1. Create a MySQL service on Aiven; wait until it's **Running**.
2. Copy the host, port, user (`avnadmin`), password, and download the **CA certificate**.
3. Aiven requires TLS — set `DB_SSL=true` and provide the CA cert.

### Backend — Render
- **Root Directory:** `user-management/backend`
- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm run migrate:prod && npm start`
- **Env vars:** all `DB_*` (with `DB_SSL=true` and inline `DB_CA_CERT`), `NODE_ENV=production`, and `CORS_ORIGIN=<frontend URL>`.

`--include=dev` ensures the pinned TypeScript / `@types` install for the build;
`migrate:prod` runs the compiled migration (no `ts-node` at runtime).

### Frontend — Vercel
- **Root Directory:** `user-management/frontend`
- **Env var:** `VITE_API_URL=https://<backend>.onrender.com/api` (include `/api`).
- Redeploy after changing env vars — Vite bakes them in at build time.

> **CORS gotcha:** `CORS_ORIGIN` (backend) and `VITE_API_URL` (frontend) must
> match exactly — no trailing slash on the origin, and `/api` on the API URL.

## Architecture Notes

- **Controller** handles HTTP only (extract request, call service, send response) via an `asyncHandler` wrapper.
- **Service** holds business logic (duplicate checks, not-found errors) and receives its repository via constructor injection.
- **Repository** is the only place SQL runs — always through `pool.execute()` prepared statements.
- Errors flow through a central handler using an `AppError` class (`message`, `statusCode`, `isOperational`).

## License

MIT
