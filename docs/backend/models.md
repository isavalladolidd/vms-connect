# Models (data access)

Sources: `backend/src/models/`

Models are the only code that queries Supabase. Every function receives the
Supabase client as its first argument (`db`) and returns objects in the shape
the API responds with (camelCase, e.g. `zoneName`, `assignedTechName`,
`coordinates: { lat, lng }`).

| Module | Table(s) | Functions |
| --- | --- | --- |
| `db.js` | – | `dbFor(auth)`: user client (RLS as `authenticated`) when there is a session, base client (`anon`) otherwise |
| `zones.model.js` | `zones` | `list`, `findById` |
| `technicians.model.js` | `technicians`, `technician_zones` | `list` |
| `links.model.js` | `links` | `list`, `findById`, `create`, `update`, `remove` |
| `clients.model.js` | `clients` | `list`, `findById`, `findByEmail`, `create`, `update`, `remove` |
| `tickets.model.js` | `tickets`, `ticket_history`, `ticket_evidence` | `list`, `findById`, `create`, `update`, `remove`, `addHistory`, `openLoadByTechnician` |
| `evidence.model.js` | `ticket_evidence`, Storage bucket `ticket-evidence` | `uploadFile`, `removeFiles`, `insert`, `signUrls` |
| `memory.model.js` | – (in memory) | Doubts and admin users directory, pending migration |
| `index.js` | – | Re-exports all models. Tests replace this module with `tests/helpers/memory-models.js`. |

## Identifiers

| Resource | Accepted in the URL |
| --- | --- |
| Ticket | `1003`, `VMS-1003`, legacy `tkt-1003` |
| Client | `5`, `CL-005`, legacy `cli-05` |
| Link | its text id, e.g. `link-rmo-02` |
