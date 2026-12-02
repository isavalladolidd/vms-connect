# Documentation

Each source file starts with a `// documentation: <path>` comment pointing to the doc that explains it.

## Backend

| Doc | Source |
| --- | --- |
| [Architecture (routes → controllers → services → models)](backend/architecture.md) | `backend/src/utils/`, `backend/src/middlewares/error-handler.js` |
| [App and server](backend/app-and-server.md) | `backend/src/app.js` |
| [Config](backend/config.md) | `backend/src/config/config.js` |
| [Supabase clients](backend/supabase-clients.md) | `backend/src/clients/vms_supabase.js` |
| [Middlewares](backend/middlewares.md) | `backend/src/middlewares/auth.js`, `backend/src/middlewares/roles.js`, `backend/src/middlewares/error-handler.js` |
| [Controllers](backend/controllers.md) | `backend/src/controllers/` |
| [Services](backend/services.md) | `backend/src/services/` |
| [Models](backend/models.md) | `backend/src/models/` |
| [Database](backend/database.md) | `supabase/migrations/`, `backend/scripts/verify-persistence.mjs` |
| [Auth routes](backend/routes-auth.md) | `backend/src/routes/auth.js` |
| [Users routes](backend/routes-users.md) | `backend/src/routes/users.js` |
| [User service](backend/services-user.md) | `backend/src/services/user.js` |
| [Operations, Tickets, WebSocket & Swagger](backend/routes-operations.md) | `backend/src/routes/operations.js` (+ `tickets.js`, `links.js`, `clients.js`, `zones.js`, `doubts.js`, `admin.js`), `backend/src/services/mailer.js`, `backend/src/sockets/realtime.js`, `backend/src/config/swagger.js` |

## Request flow

```
request ──▶ route ──▶ middleware ──▶ controller ──▶ service ──▶ model ──▶ Supabase
                      (BearerTokenGlobal (DTO         (business   (createUserClient,
                       or SupabaseJWT,    validation)  rules)      RLS as the user)
                       requireRole)
```
