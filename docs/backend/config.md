# Config

Source: `backend/src/config/config.js`

Exports `PORT` (defaults to `4000`) and `CORS_ORIGIN` (defaults to `"*"`) from `process.env`.

## Environment variables

Defined in `backend/.env` (copy `backend/.env.example`).

| Variable | Used by | Description |
| --- | --- | --- |
| `SUPABASE_URL` | [Supabase clients](supabase-clients.md) | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | [Supabase clients](supabase-clients.md) | Supabase publishable key |
| `SUPER_SECRET_KEY` | `BearerTokenGlobal` | Shared secret for login, signup, and refresh |
| `PORT` | `config.js` | HTTP port (default `4000`) |
| `CORS_ORIGIN` | `config.js`, `app.js` | Allowed CORS origin(s), comma-separated or `*` |

