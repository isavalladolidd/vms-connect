# Users routes

Source: `backend/src/routes/users.js`. Mounted at the root.

Both routes use `SupabaseJWT` and pass `req.auth` to the service.

## POST `/users`

Creates a user row. Admin only.

Body: `username`, `email`, `number`, `name`, `lastname`, `user_role`.

`user_role` must be one of `user`, `admin`, `employee`.

Flow:

1. `406` if `user_role` is not allowed.
2. The caller is looked up with `userService.GetUserByEmail(req.auth, req.user.email)`.
3. `403 Forbidden` unless the caller's `user_rol` is `admin`.
4. `userService.CreateUser(req.auth, ...)`.
5. `200`: `{ created: true }`.

## GET `/users`

Query: `email` and/or `user_id`. If neither is provided, calls `userService.GetAllUsers(req.auth)` to list users visible under the caller's RLS policy.

`200`: `{ user_by_id, user_by_email }` (or `{ users }` when listing all).

## DELETE `/users/:id`

Deletes a user row by `id`. Admin only (`caller.user_rol === "admin"`).

`200`: `{ deleted: true, id }`.

## Security note

The `admin` check in the route is **basic backend authorization**. It is not the security boundary. The service queries through `createUserClient`, so the database RLS policies enforce who can read or insert, even if the route check were bypassed or forgotten. See [User service](services-user.md).
