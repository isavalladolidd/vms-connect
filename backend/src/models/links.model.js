// documentation: docs/backend/models.md
import { fromDbError } from "../utils/errors.js";

const SELECT = "*, zone:zones(name), client:clients(id, name, company)";

export function toLink(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    type: row.type,
    zoneId: row.zone_id,
    zoneName: row.zone?.name ?? null,
    coordinates: { lat: row.lat, lng: row.lng },
    status: row.status,
    frequencyGhz: row.frequency,
    throughputMbps: row.throughput_mbps === null ? null : Number(row.throughput_mbps),
    latencyMs: row.latency_ms === null ? null : Number(row.latency_ms),
    clientId: row.client_id,
    clientName: row.client?.company || row.client?.name || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Campos de la API -> columnas de la tabla (solo los que vienen definidos)
function toRow(fields) {
  const map = {
    id: "id",
    code: "code",
    name: "name",
    type: "type",
    zoneId: "zone_id",
    clientId: "client_id",
    status: "status",
    frequencyGhz: "frequency",
    throughputMbps: "throughput_mbps",
    latencyMs: "latency_ms",
  };
  const row = {};
  for (const [key, column] of Object.entries(map)) {
    if (fields[key] !== undefined) row[column] = fields[key];
  }
  if (fields.coordinates) {
    row.lat = fields.coordinates.lat;
    row.lng = fields.coordinates.lng;
  }
  return row;
}

export async function list(db, { zoneId, status } = {}) {
  let query = db.from("links").select(SELECT).order("id");
  if (zoneId) query = query.eq("zone_id", zoneId);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw fromDbError(error, "Link");
  return data.map(toLink);
}

export async function findById(db, id) {
  const { data, error } = await db.from("links").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw fromDbError(error, "Link");
  return data ? toLink(data) : null;
}

export async function create(db, fields) {
  const { data, error } = await db.from("links").insert(toRow(fields)).select(SELECT).single();
  if (error) throw fromDbError(error, "Link");
  return toLink(data);
}

export async function update(db, id, fields) {
  const { data, error } = await db
    .from("links")
    .update(toRow(fields))
    .eq("id", id)
    .select(SELECT)
    .maybeSingle();
  if (error) throw fromDbError(error, "Link");
  return data ? toLink(data) : null;
}

export async function remove(db, id) {
  const { data, error } = await db.from("links").delete().eq("id", id).select("id");
  if (error) throw fromDbError(error, "Link");
  return data.length > 0;
}
