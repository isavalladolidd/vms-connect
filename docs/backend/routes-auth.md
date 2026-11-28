# Auth routes

Source: `backend/src/routes/auth.js`. Mounted at `/auth`.

| Method | Path | Middleware | Description |
| --- | --- | --- | --- |
| POST | `/auth/login` | `BearerTokenGlobal` | Sign in with email and password |
| POST | `/auth/signup` | `BearerTokenGlobal` | Register a new user with email and password |
| POST | `/auth/refresh` | `BearerTokenGlobal` | Exchange a refresh token for a new session |
| POST | `/auth/logout` | `SupabaseJWT` | Revoke the current user session in Supabase |
| GET | `/auth/me` | `SupabaseJWT` | Return the authenticated user |

## POST `/auth/login`

Body: `{ "email": string, "password": string }`

- `400` if email or password is missing.
- `401 Invalid credentials` if Supabase rejects them.
- `200`: `{ access_token, refresh_token, expires_at, user: { id, email, user_rol } }`

## POST `/auth/signup`

Body: `{ "email": string, "password": string, "name"?: string }`

- `400` if email or password is missing, password is shorter than 6 characters, or Supabase rejects the signup.
- `201`: `{ access_token, refresh_token, expires_at, confirmation_required, user: { id, email } }` (tokens are `null` and `confirmation_required: true` when email confirmation is enabled in Supabase).

## POST `/auth/refresh`

Body: `{ "refresh_token": string }`

- `400` if `refresh_token` is missing.
- `401 Invalid refresh token` if it is invalid.
- `200`: `{ access_token, refresh_token, expires_at, user?: { id, email } }`

## POST `/auth/logout`

Header: `Authorization: Bearer <access_token>`

Creates a user-scoped client via `createUserClient(req.auth.accessToken)` and calls `auth.signOut()` to revoke the user's session in Supabase.

- `401` if the access token is missing, invalid, or expired (`SupabaseJWT`).
- `500 Failed to revoke session` if Supabase returns an error.
- `200`: `{ ok: true }`

## GET `/auth/me`

Header: `Authorization: Bearer <access_token>`

`200`: `{ id, email, user_rol }` of the token's user (`user_rol` is resolved from the `users` table `user_rol` column: `"admin"`, `"employee"`, or `"user"`).

Login, signup, and refresh use the default `supabase` client; logout uses `createUserClient(accessToken)` so the caller's session is revoked. See [Supabase clients](supabase-clients.md). Middlewares are described in [Middlewares](middlewares.md).

