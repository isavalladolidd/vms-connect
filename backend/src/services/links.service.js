// documentation: docs/backend/services.md
import { dbFor, linksModel, clientsModel } from "../models/index.js";
import { emitRealtimeEvent } from "../sockets/realtime.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";

export const LINK_STATUSES = ["OPERATIVO", "DEGRADADO", "CAIDO", "MANTENIMIENTO"];

function assertStatus(status) {
  if (status !== undefined && !LINK_STATUSES.includes(status)) {
    throw new ValidationError(`Invalid link status. Allowed: ${LINK_STATUSES.join(", ")}`);
  }
}

// El id se deriva del código (único): "TORRE-PE-NORTE" -> "link-torre-pe-norte"
export function linkIdFromCode(code) {
  return `link-${code.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

async function resolveClientId(db, clientId) {
  if (clientId === undefined) return undefined;
  if (clientId === null) return null;
  const client = await clientsModel.findById(db, clientId);
  if (!client) throw new ValidationError("clientId does not exist");
  return client.id;
}

export async function listLinks(auth, filters) {
  return linksModel.list(dbFor(auth), filters);
}

export async function getLink(auth, id) {
  const link = await linksModel.findById(dbFor(auth), id);
  if (!link) throw new NotFoundError("Link or tower not found");
  return link;
}

export async function createLink(auth, dto) {
  const db = dbFor(auth);
  assertStatus(dto.status);
  const code = dto.code.trim().toUpperCase();
  const link = await linksModel.create(db, {
    id: linkIdFromCode(code),
    code,
    name: dto.name.trim(),
    type: dto.type.trim(),
    zoneId: dto.zoneId,
    clientId: await resolveClientId(db, dto.clientId),
    coordinates: dto.coordinates,
    status: dto.status || "OPERATIVO",
    frequencyGhz: dto.frequencyGhz,
    throughputMbps: dto.throughputMbps,
    latencyMs: dto.latencyMs,
  });
  emitRealtimeEvent("link:created", { link });
  return link;
}

export async function updateLink(auth, id, dto) {
  const db = dbFor(auth);
  assertStatus(dto.status);
  const fields = { ...dto };
  if (fields.clientId !== undefined) fields.clientId = await resolveClientId(db, fields.clientId);
  for (const key of ["name", "type", "frequencyGhz"]) {
    if (typeof fields[key] === "string") fields[key] = fields[key].trim();
  }
  if (Object.keys(fields).length === 0) {
    throw new ValidationError("No editable fields were provided");
  }
  const link = await linksModel.update(db, id, fields);
  if (!link) throw new NotFoundError("Link or tower not found");
  emitRealtimeEvent("link:updated", { link });
  return link;
}

// Endpoint histórico del dashboard: solo estado y telemetría.
export async function updateLinkStatus(auth, id, { status, latencyMs, throughputMbps }) {
  const fields = {};
  if (status !== undefined) fields.status = status;
  if (latencyMs !== undefined) fields.latencyMs = latencyMs;
  if (throughputMbps !== undefined) fields.throughputMbps = throughputMbps;
  return updateLink(auth, id, fields);
}

export async function deleteLink(auth, id) {
  const removed = await linksModel.remove(dbFor(auth), id);
  if (!removed) throw new NotFoundError("Link or tower not found");
  emitRealtimeEvent("link:deleted", { id });
  return { id };
}
