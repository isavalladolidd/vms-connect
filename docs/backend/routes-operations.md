# Operations, Tickets, Map, Mailer, WebSocket, and Swagger

Sources:
- `backend/src/routes/operations.js` (mounts `tickets.js`, `links.js`, `clients.js`, `zones.js`, `doubts.js`, `admin.js`)
- Controllers, services and models: see [architecture](architecture.md)
- `backend/src/services/mailer.js`
- `backend/src/sockets/realtime.js`
- `backend/src/config/swagger.js`

These modules implement the full functional scope defined in `propuesta-proyecto-vms.md`.

## Endpoints

Zones, technicians, links, clients, tickets, ticket history and evidence are stored in Supabase ([database](database.md)). Doubts and the admin users directory are still in memory.

| Method | Path | Middleware | Description |
| --- | --- | --- | --- |
| GET | `/zones` | Public | Returns coverage zones, coordinates, link counts, and assigned technicians |
| GET | `/technicians` | `SupabaseJWT` | Returns technicians/operators and their open ticket load |
| GET | `/links` | Public | Returns geolocated microwave towers/links (`?zoneId=`, `?status=`) |
| GET | `/links/:id` | Public | Returns one link/tower |
| POST | `/links` | `SupabaseJWT` + `requireAdminRole` | Creates a link/tower (id derived from `code`) and emits `link:created` |
| PATCH | `/links/:id` | `SupabaseJWT` + `requireAdminRole` | Edits a link/tower and emits `link:updated` |
| DELETE | `/links/:id` | `SupabaseJWT` + `requireAdminRole` | Deletes a link/tower; its tickets keep existing without a link |
| PATCH | `/links/:id/status` | `SupabaseJWT` | Updates link status (`OPERATIVO`, `DEGRADADO`, `CAIDO`, `MANTENIMIENTO`), latency, or throughput and emits `link:updated` over Socket.IO |
| GET | `/tickets` | `SupabaseJWT` | Lists support tickets (`?zoneId=`, `?status=`, `?linkId=`, `?clientEmail=`) and overview metrics |
| GET | `/tickets/:id` | `SupabaseJWT` | Returns a single ticket with full status history and photographic evidence |
| POST | `/tickets` | `SupabaseJWT` | Creates a ticket (`CREADO`), auto-assigns a technician by coverage zone with open-ticket load balancing, sends an email notification, and emits `ticket:created` |
| PATCH | `/tickets/:id` | `SupabaseJWT` | Edits title, description, category, priority, zone, link or coordinates and records it in the history |
| DELETE | `/tickets/:id` | `SupabaseJWT` + `requireAdminRole` | Deletes the ticket, its history and its evidence files |
| GET | `/tickets/:id/evidence` | `SupabaseJWT` | Lists the evidence with signed Storage URLs (1 h) |
| PATCH | `/tickets/:id/status` | `SupabaseJWT` | Updates ticket status (`EN PROCESO`, `RESUELTO`, `CANCELADO`), sends an automatic email notification, and emits `ticket:updated` |
| POST | `/tickets/:id/evidence` | `SupabaseJWT` | Uploads photographic evidence (`dataUrl`, `caption`) to the private Supabase Storage bucket `ticket-evidence`, stores its reference in `ticket_evidence`, and emits `ticket:updated` |
| POST | `/tickets/:id/rating` | `SupabaseJWT` | Records client rating (`score` 1–5, `comment`) once resolved |
| GET | `/notifications` | `SupabaseJWT` | Returns the audit log of lifecycle email notifications sent |
| GET | `/clients` | `SupabaseJWT` + `requireAdminRole` (`user_rol === 'admin'`) | Lists clients with their associated doubts and support tickets |
| POST | `/clients` | `SupabaseJWT` + `requireAdminRole` (`user_rol === 'admin'`) | Registers a new client in the directory |
| GET | `/clients/:id` | `SupabaseJWT` + `requireAdminRole` | Returns one client with its tickets and doubts |
| PATCH | `/clients/:id` | `SupabaseJWT` + `requireAdminRole` | Updates a client |
| DELETE | `/clients/:id` | `SupabaseJWT` + `requireAdminRole` | Deletes a client; its tickets and links are kept without a client |
| GET | `/doubts` | `SupabaseJWT` + `requireAdminRole` (`user_rol === 'admin'`) | Lists client doubts/inquiries (`?status=PENDIENTE\|RESPONDIDA`) |
| POST | `/doubts` | Public | Records a new client doubt/inquiry from the public contact form |
| PATCH | `/doubts/:id` | `SupabaseJWT` + `requireAdminRole` (`user_rol === 'admin'`) | Answers or updates a client doubt and emits `doubt:updated` |
| DELETE | `/doubts/:id` | `SupabaseJWT` + `requireAdminRole` (`user_rol === 'admin'`) | Deletes a doubt from the list |
| GET | `/admin/users` | `SupabaseJWT` + `requireAdminRole` (`user_rol === 'admin'`) | Lists all system users (`admin`, `employee`, `user`) |
| POST | `/admin/users` | `SupabaseJWT` + `requireAdminRole` (`user_rol === 'admin'`) | Creates a new user in the `users` table (`user_rol` column) |
| DELETE | `/admin/users/:id` | `SupabaseJWT` + `requireAdminRole` (`user_rol === 'admin'`) | Deletes a user by ID/email |
| GET | `/api-docs` | Public | Interactive Swagger UI (OpenAPI 3.0) |
| GET | `/api-docs.json` | Public | Raw OpenAPI 3.0 specification |

## Real-time WebSocket (`sockets/realtime.js`)

Mounted on the HTTP server via Socket.IO. Authenticates the handshake JWT with `supabase.auth.getUser(token)` when provided and emits:
- `connection:ready`
- `ticket:created`
- `ticket:updated`
- `link:updated`
