# App and server

Source: `backend/src/app.js`

## `app.js` (entry point)

Used by `npm run dev` (`node --env-file=.env --watch src/app.js`).

- Loads `dotenv/config`.
- Creates the Express app and the HTTP server, and attaches Socket.IO to it.
- Sets CORS headers (`CORS_ORIGIN` from [config](config.md)) and `express.json()` with an 8 MB limit, so a 5 MB evidence image (about 6.7 MB in base64) reaches the evidence validation in [services](services.md).
- Serves Swagger at `/api-docs` and the raw spec at `/api-docs.json`.
- Mounts `authRouter` at `/auth`, then `userRouter` and `operationsRouter` at the root.
- Registers `notFoundHandler` and `errorHandler` last ([middlewares](middlewares.md)).
- Listens on `PORT` from [config](config.md) (defaults to `4000`), except when `NODE_ENV=test`, so Supertest can import the app without opening a port.

The old `server/server.js` bootstrap was never used and was removed.
