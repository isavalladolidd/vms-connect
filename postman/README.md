# Postman Collection & Swagger OpenAPI Guide

This directory contains the Postman collection and environment variables to test **all** HTTP/REST endpoints of **VMS Connect** (`backend/`).

## Files

- `vms-connect.postman_collection.json`: Complete Postman v2.1 collection organized into 5 folders:
  1. **Auth (`BearerTokenGlobal` & `SupabaseJWT`)**: `POST /auth/signup`, `POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, `POST /auth/logout`
  2. **Users (RLS)**: `GET /users`, `POST /users`
  3. **Infrastructure, Geolocation & Microwave Links**: `GET /zones`, `GET /technicians`, `GET /links`, `PATCH /links/:id/status`
  4. **Tickets, Photo Evidence, Ratings & Email Notifications**: `GET /tickets`, `POST /tickets`, `GET /tickets/:id`, `PATCH /tickets/:id/status`, `POST /tickets/:id/evidence`, `POST /tickets/:id/rating`, `GET /notifications`
  5. **OpenAPI / Swagger**: `GET /api-docs.json`
- `vms-connect.postman_environment.json`: Environment variables (`base_url`, `super_secret_key`, `access_token`, `refresh_token`, `test_email`, `test_password`, `ticket_id`, `link_id`, `zone_id`).

## Quick Start in Postman

1. Import both `vms-connect.postman_collection.json` and `vms-connect.postman_environment.json` into Postman.
2. Select **VMS Connect Local Environment** in the top-right environment selector.
3. Set `super_secret_key` to match the `SUPER_SECRET_KEY` in `backend/.env`.
4. Run **`POST /auth/login`** (or **`POST /auth/signup`**) first — the included test script automatically saves `access_token` and `refresh_token` into your active Postman environment.
5. Run any protected endpoint (`/tickets`, `/links/:id/status`, `/users`, `/notifications`, `/auth/logout`).

## Interactive Swagger UI

When the backend is running (`npm run dev` in `backend/`), open:

- **Swagger UI**: `http://localhost:4000/api-docs`
- **Raw OpenAPI 3.0 JSON**: `http://localhost:4000/api-docs.json`
