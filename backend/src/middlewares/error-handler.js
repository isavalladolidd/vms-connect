// documentation: docs/backend/middlewares.md
import { HttpError } from "../utils/errors.js";

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
}

// Último middleware: convierte cualquier error en una respuesta JSON consistente.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    const body = { error: err.message };
    if (err.code) body.code = err.code;
    if (err.details) body.details = err.details;
    return res.status(err.status).json(body);
  }
  // Errores de express.json(): JSON mal formado o cuerpo demasiado grande
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Malformed JSON body" });
  }
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large" });
  }
  if (process.env.NODE_ENV !== "test") {
    console.error(err);
  }
  res.status(500).json({ error: "Internal server error" });
}
