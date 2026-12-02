# Middlewares

Sources: `backend/src/middlewares/auth.js`, `backend/src/middlewares/roles.js`, `backend/src/middlewares/error-handler.js`

There are two middlewares with different purposes. Both expect `Authorization: Bearer <token>`.

## `BearerTokenGlobal`

Checks that the token equals the shared secret `SUPER_SECRET_KEY` from the environment. It identifies the **calling application**, not a user.

- `401 Missing Token`: no `Bearer` header.
- `403 Invalid Token.`: token differs from `SUPER_SECRET_KEY`.

Used on routes that run before any user session exists: `POST /auth/login`, `POST /auth/signup`, and `POST /auth/refresh`.

## `SupabaseJWT`

Validates a **user's Supabase access token** (the one returned by `/auth/login`) with `supabase.auth.getUser(token)`.

- `401 Missing Token`: no `Bearer` header.
- `401 Invalid or expired token.`: Supabase rejected the token.

On success it sets:

| Property | Value |
| --- | --- |
| `req.user` | The Supabase auth user (`id`, `email`, ...) |
| `req.auth` | `{ user, accessToken }`, the user metadata that services receive to build a `createUserClient` |

## Which one to use

| Route type | Middleware |
| --- | --- |
| Login / refresh (no user yet) | `BearerTokenGlobal` |
| Anything done as a logged-in user | `SupabaseJWT` |

## `OptionalSupabaseJWT`

For public routes (`GET /zones`, `GET /links`). If a valid token is sent it sets `req.auth` and `req.user` like `SupabaseJWT`; otherwise the request continues as anonymous (no 401).

## `requireRole(...roles)` / `requireAdminRole` (`roles.js`)

Runs after `SupabaseJWT`. Resolves the app role (`users` table, then the admin directory, then auth metadata) and answers `403` if it is not one of the allowed roles.

## `errorHandler` and `notFoundHandler` (`error-handler.js`)

Registered last in `app.js`. Unknown routes return `404`. Typed errors from `src/utils/errors.js` return their status; malformed JSON returns `400`, a body over the limit returns `413`, and any other error is logged and returns `500`. See [architecture](architecture.md).
