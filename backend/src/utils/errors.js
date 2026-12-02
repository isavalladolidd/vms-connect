// documentation: docs/backend/architecture.md
// Errores de dominio con su código HTTP. Los servicios y modelos los lanzan y
// el middleware error-handler los convierte en la respuesta JSON.

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    if (details !== undefined) this.details = details;
  }
}

export class ValidationError extends HttpError {
  constructor(message, details) {
    super(400, message, details);
  }
}

export class UnauthorizedError extends HttpError {
  constructor(message = "Unauthorized") {
    super(401, message);
  }
}

export class ForbiddenError extends HttpError {
  constructor(message = "Forbidden") {
    super(403, message);
  }
}

export class NotFoundError extends HttpError {
  constructor(message = "Not found") {
    super(404, message);
  }
}

export class ConflictError extends HttpError {
  constructor(message) {
    super(409, message);
  }
}

export class PayloadTooLargeError extends HttpError {
  constructor(message) {
    super(413, message);
  }
}

export class UpstreamError extends HttpError {
  constructor(message, code) {
    super(503, message);
    if (code) this.code = code;
  }
}

// Traduce errores de PostgREST/PostgreSQL (Supabase) a errores de dominio.
export function fromDbError(error, entity = "Resource") {
  if (!error) return null;
  switch (error.code) {
    case "PGRST116":
      return new NotFoundError(`${entity} not found`);
    case "23505":
      return new ConflictError(`${entity} already exists`);
    case "23503":
      return new ValidationError(`${entity} references a record that does not exist or is still in use`);
    case "23514":
    case "23502":
    case "22P02":
      return new ValidationError(`Invalid ${entity.toLowerCase()} data`);
    default: {
      const err = new Error(error.message || "Database error");
      err.cause = error;
      return err;
    }
  }
}
