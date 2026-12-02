# vms-connect

Web application with an Express backend that uses Supabase for authentication and data.

## Project structure

```
.
├── .gitignore
├── backend
│   ├── .env.example
│   ├── package.json
│   ├── scripts            verify-persistence.mjs (restart check)
│   ├── tests              Jest + Supertest (unit, integration, helpers)
│   └── src
│       ├── app.js
│       ├── clients        Supabase clients
│       ├── config         Environment config and Swagger spec
│       ├── routes         HTTP entry: paths and middlewares only
│       ├── controllers    HTTP coordination and input validation (DTOs)
│       ├── services       Business rules (assignment, statuses, evidence, emails)
│       ├── models         Data access to Supabase (PostgreSQL + Storage)
│       ├── middlewares    Auth, roles and error handler
│       ├── sockets        Socket.IO real-time events
│       └── utils          Typed HTTP errors and validation helpers
├── supabase
│   ├── config.jsonc       Supabase CLI config (local stack)
│   └── migrations         Schema, RLS, Storage bucket and demo data
├── docs                   Documentation, see docs/README.md
├── frontend
│   ├── .env.example
│   └── package.json
└── README.md
```

## Getting started

### 1. Database (Supabase)

Apply the migrations in `supabase/migrations/` to your Supabase project (tables, relations, RLS, the private `ticket-evidence` Storage bucket and demo data):

```bash
supabase login
supabase link --project-ref <project-ref>
supabase db push
```

Without the CLI, paste the three `.sql` files into the Supabase SQL Editor in order. To run everything locally instead, use `supabase start` (Docker) and copy `API_URL` and `PUBLISHABLE_KEY` from `supabase status` into `backend/.env`. Details in [docs/backend/database.md](docs/backend/database.md).

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in the values
npm run dev
```

Required variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPER_SECRET_KEY`, `PORT`. Optional: `CORS_ORIGIN` and the `SMTP_*` variables (without SMTP, emails are simulated).

### 3. Frontend (in another terminal)

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL and VITE_APP_CLIENT_TOKEN (= SUPER_SECRET_KEY)
npm run dev            # http://localhost:5173
```

## Tests

```bash
cd backend
npm test
```

Jest + Supertest. `tests/unit` covers the business rules (technician assignment, evidence validation, ticket service) and `tests/integration` covers the `/tickets`, `/links` and `/clients` endpoints through the real Express app. Supabase Auth and the data layer (`src/models`) are replaced by in-memory fakes (`tests/helpers/`), so the tests need no `.env` and no network.

Persistence against the real database (create a ticket, restart the API, read it back):

```bash
cd backend
E2E_EMAIL=<existing user> E2E_PASSWORD=<password> npm run verify:persistence
```

## Authentication overview

- **`BearerTokenGlobal`**: shared secret (`SUPER_SECRET_KEY`) for `/auth/login` and `/auth/refresh`.
- **`SupabaseJWT`**: validates the user's Supabase access token for every other route.
- **Supabase clients**: the default `supabase` client (anonymous, used only for public reads and token checks), `createUserClient(accessToken)` (acts as the authenticated user, so RLS applies) and `createAuthClient()` (a throwaway client for login/signup/refresh, so the shared client never keeps a user session). Services receive the user metadata and query through `createUserClient`.

## Documentation

Full documentation lives in [docs/](docs/README.md). Every source file starts with a `// documentation: <path>` comment pointing to its doc.
