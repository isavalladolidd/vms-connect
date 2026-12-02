# Database (Supabase)

Sources: `supabase/migrations/`, `backend/scripts/verify-persistence.mjs`

## Schema

| Table | Key | Relations |
| --- | --- | --- |
| `zones` | `id` text | – |
| `technicians` | `id` text | N:M with `zones` through `technician_zones` |
| `clients` | `id` identity, `code` = `CL-###` (generated) | `zone_id` → `zones` (set null) |
| `links` | `id` text, `code` unique | `zone_id` → `zones` (restrict), `client_id` → `clients` (set null) |
| `tickets` | `id` identity from 1001, `code` = `VMS-####` (generated) | `zone_id` → `zones` (restrict), `link_id` → `links` (set null), `client_id` → `clients` (set null), `assigned_tech_id` → `technicians` (set null) |
| `ticket_history` | identity | `ticket_id` → `tickets` (cascade) |
| `ticket_evidence` | uuid | `ticket_id` → `tickets` (cascade); file in Storage bucket `ticket-evidence` |

`CHECK` constraints mirror the service rules (statuses, priority, rating 1–5,
non-blank title and description). `updated_at` is maintained by triggers.

## RLS

RLS is enabled on every table. `zones`, `technicians`, `technician_zones` and
`links` are readable by `anon` (public map). Everything else requires the
`authenticated` role. Role checks (admin) are done by the backend
(`middlewares/roles.js`). The `ticket-evidence` bucket is private and only
`authenticated` users can read, upload or delete in it.

## Applying the migrations

Linked project (recommended):

```bash
supabase login
supabase link --project-ref <project-ref>
supabase db push
```

Or paste the three files from `supabase/migrations/` into the Supabase SQL
Editor, in order: schema, demo data (the same data that used to live in memory)
and explicit Data API grants.

Local development with Docker:

```bash
supabase start     # applies the migrations to a local stack
supabase status    # prints API_URL and PUBLISHABLE_KEY for backend/.env
```

## Persistence check

```bash
cd backend
E2E_EMAIL=<existing user> E2E_PASSWORD=<password> npm run verify:persistence
```

It starts the API, creates a ticket, stops the API, starts it again and reads
the same ticket back. It prints `PASS` when the ticket survived the restart.
