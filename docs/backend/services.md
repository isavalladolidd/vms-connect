# Services

Sources: `backend/src/services/`

Services hold the business rules. They receive `auth` (`req.auth`, the user's
JWT) and get a Supabase client with `dbFor(auth)` so RLS applies as that user.

| Service | Rules |
| --- | --- |
| `tickets.service.js` | Creates tickets in `CREADO`, resolves zone from the link when only `linkId` is sent, assigns a technician (`assignment.js`), links the ticket to an existing client by email, writes history on every change, validates `status` (`CREADO`, `EN PROCESO`, `RESUELTO`, `CANCELADO`), `priority` and rating (integer 1–5), uploads evidence to Storage, sends emails, and emits `ticket:*` events. Deleting a ticket removes its Storage files. |
| `assignment.js` | `pickTechnician(technicians, zoneId, load)`: technician of the zone with the fewest open tickets (`CREADO`/`EN PROCESO`); falls back to all technicians if the zone has none. Pure function. |
| `evidence-file.js` | `parseImageDataUrl(dataUrl)`: accepts base64 PNG, JPEG, WEBP or GIF up to 5 MB (400 / 413 otherwise). |
| `links.service.js` | Link CRUD. The id is derived from the unique `code`. Validates status (`OPERATIVO`, `DEGRADADO`, `CAIDO`, `MANTENIMIENTO`) and that `clientId` exists. Emits `link:*` events. |
| `clients.service.js` | Client CRUD. Validates status (`ACTIVO`, `MANTENIMIENTO`, `SUSPENDIDO`, `INACTIVO`). The list adds each client's tickets and doubts. Deleting a client keeps its tickets and links without a client. |
| `zones.service.js` | Zones with their technicians, link count and open tickets; technicians with their open-ticket load. Zone create/update/delete is pending (owner: Isabel). |
| `metrics.service.js` | Overview metrics returned with `/tickets`, `/links`, `/clients` and `/doubts`. |
| `doubts.service.js` | Website doubts. **Still in memory.** |
| `directory.service.js` | Admin users directory. **Still in memory.** Creating a user with role `user` also creates a client. |
| `auth.service.js` | Login, signup, refresh, logout and role resolution (`users` table → directory → auth metadata). Uses `createAuthClient()` so the shared client never keeps a user session. |
| `mailer.js` | Ticket lifecycle emails (see [routes-operations](routes-operations.md)). |
| `user.js` | `users` table (see [services-user](services-user.md)). |

## Evidence flow (Supabase Storage)

1. `POST /tickets/:id/evidence` (or `evidenceDataUrl` on `POST /tickets`) sends a base64 data URL.
2. `parseImageDataUrl` validates type and size before anything is written.
3. The file is uploaded to the private bucket `ticket-evidence` at `tickets/<ticketId>/<uuid>.<ext>`.
4. A row in `ticket_evidence` stores the path, type, size, caption and uploader. If that insert fails, the uploaded file is deleted.
5. Reading a ticket (`GET /tickets`, `GET /tickets/:id`, `GET /tickets/:id/evidence`) returns each evidence with a signed `url` that expires in 1 hour. Without a session the API answers 401 and the bucket is not public.
