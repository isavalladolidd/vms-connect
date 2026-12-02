// documentation: docs/backend/architecture.md
// Validación de forma de las entradas HTTP (DTOs). Los controladores la usan
// antes de llamar a los servicios; las reglas de negocio viven en los servicios.
import { ValidationError } from "./errors.js";

export const isFilledString = (v) => typeof v === "string" && v.trim().length > 0;

// Campos de texto obligatorios: deben ser strings que no queden vacíos con trim().
export function requireStrings(body, fields, message) {
  const missing = fields.filter((f) => !isFilledString(body?.[f]));
  if (missing.length > 0) {
    throw new ValidationError(message || `${fields.join(" and ")} are required`, { missing });
  }
}

// Campos de texto opcionales: si vienen, deben ser strings no vacíos.
export function optionalStrings(body, fields) {
  const invalid = fields.filter((f) => body?.[f] !== undefined && !isFilledString(body[f]));
  if (invalid.length > 0) {
    throw new ValidationError(`${invalid.join(", ")} must be non-empty strings`, { invalid });
  }
}

export function optionalNumber(value, field) {
  if (value === undefined || value === null || value === "") return undefined;
  const n = Number(value);
  if (!Number.isFinite(n)) throw new ValidationError(`${field} must be a number`);
  return n;
}

export function parseCoordinates(value, field = "coordinates", { required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) throw new ValidationError(`${field} is required`);
    return undefined;
  }
  const lat = Number(value?.lat);
  const lng = Number(value?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    throw new ValidationError(`${field} must be { lat, lng } with valid values`);
  }
  return { lat, lng };
}

// Campos opcionales que llegan como "" o solo espacios se tratan como no enviados
// (los formularios del frontend mandan "" cuando el usuario deja el campo vacío).
export function dropBlank(body, fields) {
  const out = { ...(body || {}) };
  for (const f of fields) {
    if (typeof out[f] === "string" && out[f].trim() === "") delete out[f];
  }
  return out;
}

// Copia solo las llaves permitidas que sí vienen en el body.
export function pick(body, keys) {
  const out = {};
  for (const k of keys) {
    if (body?.[k] !== undefined) out[k] = body[k];
  }
  return out;
}
