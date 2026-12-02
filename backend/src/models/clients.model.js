// documentation: docs/backend/models.md
import { fromDbError } from "../utils/errors.js";

const SELECT = "*, zone:zones(name), links(id)";

// Acepta 5, "5", "CL-005" o el id histórico "cli-05".
export function parseClientId(value) {
  const match = String(value ?? "").trim().match(/^(?:CL-|cli-)?0*(\d+)$/i);
  return match ? Number(match[1]) : null;
}

export function toClient(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    zoneId: row.zone_id,
    zoneName: row.zone?.name ?? null,
    servicePlan: row.service_plan,
    status: row.status,
    linkIds: (row.links || []).map((l) => l.id).sort(),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRow(fields) {
  const map = {
    name: "name",
    company: "company",
    email: "email",
    phone: "phone",
    zoneId: "zone_id",
    servicePlan: "service_plan",
    status: "status",
  };
  const row = {};
  for (const [key, column] of Object.entries(map)) {
    if (fields[key] !== undefined) row[column] = fields[key];
  }
  if (row.email) row.email = row.email.trim().toLowerCase();
  return row;
}

export async function list(db) {
  const { data, error } = await db.from("clients").select(SELECT).order("id");
  if (error) throw fromDbError(error, "Client");
  return data.map(toClient);
}

export async function findById(db, idOrCode) {
  const id = parseClientId(idOrCode);
  if (id === null) return null;
  const { data, error } = await db.from("clients").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw fromDbError(error, "Client");
  return data ? toClient(data) : null;
}

export async function findByEmail(db, email) {
  const { data, error } = await db
    .from("clients")
    .select(SELECT)
    .eq("email", String(email).trim().toLowerCase())
    .maybeSingle();
  if (error) throw fromDbError(error, "Client");
  return data ? toClient(data) : null;
}

export async function create(db, fields) {
  const { data, error } = await db.from("clients").insert(toRow(fields)).select(SELECT).single();
  if (error) throw fromDbError(error, "Client");
  return toClient(data);
}

export async function update(db, idOrCode, fields) {
  const id = parseClientId(idOrCode);
  if (id === null) return null;
  const { data, error } = await db
    .from("clients")
    .update(toRow(fields))
    .eq("id", id)
    .select(SELECT)
    .maybeSingle();
  if (error) throw fromDbError(error, "Client");
  return data ? toClient(data) : null;
}

export async function remove(db, idOrCode) {
  const id = parseClientId(idOrCode);
  if (id === null) return false;
  const { data, error } = await db.from("clients").delete().eq("id", id).select("id");
  if (error) throw fromDbError(error, "Client");
  return data.length > 0;
}
