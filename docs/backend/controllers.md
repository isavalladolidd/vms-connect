# Controllers

Sources: `backend/src/controllers/*.controller.js`

A controller receives `req`, validates the input shape with the helpers in
`src/utils/validate.js`, calls one service function, and sends the response.
It never talks to Supabase directly. See [architecture](architecture.md).

| Controller | Routes file | Endpoints |
| --- | --- | --- |
| `tickets.controller.js` | `routes/tickets.js` | `GET/POST /tickets`, `GET/PATCH/DELETE /tickets/:id`, `PATCH /tickets/:id/status`, `GET/POST /tickets/:id/evidence`, `POST /tickets/:id/rating` |
| `links.controller.js` | `routes/links.js` | `GET/POST /links`, `GET/PATCH/DELETE /links/:id`, `PATCH /links/:id/status` |
| `clients.controller.js` | `routes/clients.js` | `GET/POST /clients`, `GET/PATCH/DELETE /clients/:id` |
| `zones.controller.js` | `routes/zones.js` | `GET /zones`, `GET /technicians` |
| `doubts.controller.js` | `routes/doubts.js` | `GET/POST /doubts`, `PATCH/DELETE /doubts/:id` |
| `admin.controller.js` | `routes/admin.js` | `GET/POST /admin/users`, `DELETE /admin/users/:id`, `GET /notifications` |
| `auth.controller.js` | `routes/auth.js` | `/auth/login`, `/auth/signup`, `/auth/refresh`, `/auth/logout`, `/auth/me` |
| `users.controller.js` | `routes/users.js` | `POST/GET /users`, `DELETE /users/:id` |

## Ticket input rules (`POST /tickets`)

- `title` and `description` are required and must be strings with content.
  Empty, whitespace-only, or non-string values return **400**.
- Optional fields (`category`, `priority`, `zoneId`, `linkId`, `clientName`,
  `evidenceCaption`, `evidenceDataUrl`) sent as `""` are ignored; any other
  non-string value returns 400.
- `coordinates`, if sent, must be `{ lat, lng }`.
