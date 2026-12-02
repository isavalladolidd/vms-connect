# Backend architecture

The backend follows MVC with an extra data-access layer. Each layer has one job:

```
HTTP request
   │
   ▼
routes/        Declares the path and its middlewares only (auth, role).
   │
   ▼
controllers/   HTTP coordination: validates the input shape (DTO), calls the
   │           service, and builds the response. No business rules, no SQL.
   ▼
services/      Business rules: technician assignment by zone, allowed status
   │           values, rating range, evidence upload, emails and Socket.IO events.
   ▼
models/        Data access to Supabase (PostgreSQL + Storage). Maps table rows
   │           to the JSON shape the API returns.
   ▼
Supabase       Tables with foreign keys and RLS, private Storage bucket.
```

## Errors

Services and models throw typed errors from `src/utils/errors.js`
(`ValidationError` 400, `UnauthorizedError` 401, `ForbiddenError` 403,
`NotFoundError` 404, `ConflictError` 409, `PayloadTooLargeError` 413,
`UpstreamError` 503). `src/middlewares/error-handler.js` is the last middleware
and turns them into `{ "error": "..." }` with the matching status. Database
errors are translated by `fromDbError` (unique violation → 409, foreign key →
400, check constraint → 400). Anything else is logged and answered with 500.

Express 5 forwards rejected promises from async handlers to the error handler,
so controllers do not need `try/catch`.

## Validation helpers (`src/utils/validate.js`)

| Helper | Use |
| --- | --- |
| `requireStrings(body, fields)` | Required text fields: must be strings that are not empty after `trim()` |
| `optionalStrings(body, fields)` | If present, must be non-empty strings |
| `dropBlank(body, fields)` | Optional fields sent as `""` by the frontend forms count as not sent |
| `optionalNumber(value, field)` | Numeric fields (telemetry) |
| `parseCoordinates(value)` | `{ lat, lng }` within valid ranges |
| `pick(body, keys)` | Whitelists the accepted fields |

## What is still in memory

Doubts (`/doubts`) and the admin users directory (`/admin/users`) still live in
`src/models/memory.model.js`. Their persistence is pending (owner: Isabel).
