// documentation: docs/backend/models.md
import { fromDbError } from "../utils/errors.js";

const SELECT = `*,
  zone:zones(name, code),
  link:links(name),
  tech:technicians(name, email),
  history:ticket_history(status, note, by_email, at),
  evidence:ticket_evidence(id, caption, storage_path, content_type, size_bytes, uploaded_by, uploaded_at)`;

export const OPEN_STATUSES = ["CREADO", "EN PROCESO"];

// Acepta 1003, "1003", "VMS-1003" o el id histórico "tkt-1003".
export function parseTicketId(value) {
  const match = String(value ?? "").trim().match(/^(?:VMS-|tkt-)?(\d+)$/i);
  return match ? Number(match[1]) : null;
}

export function toTicket(row) {
  const byDate = (a, b) => new Date(a.at ?? a.uploaded_at) - new Date(b.at ?? b.uploaded_at);
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description,
    category: row.category,
    priority: row.priority,
    status: row.status,
    zoneId: row.zone_id,
    zoneName: row.zone?.name ?? null,
    linkId: row.link_id,
    linkName: row.link?.name || "Infraestructura General de Zona",
    clientId: row.client_id,
    clientEmail: row.client_email,
    clientName: row.client_name,
    assignedTechId: row.assigned_tech_id,
    assignedTechName: row.tech?.name ?? null,
    assignedTechEmail: row.tech?.email ?? null,
    coordinates: row.lat === null || row.lng === null ? null : { lat: row.lat, lng: row.lng },
    evidence: [...(row.evidence || [])].sort(byDate).map((ev) => ({
      id: ev.id,
      caption: ev.caption,
      storagePath: ev.storage_path,
      contentType: ev.content_type,
      sizeBytes: ev.size_bytes,
      uploadedBy: ev.uploaded_by,
      uploadedAt: ev.uploaded_at,
    })),
    rating: row.rating_score
      ? {
          score: row.rating_score,
          comment: row.rating_comment,
          ratedAt: row.rated_at,
          ratedBy: row.rated_by,
        }
      : null,
    history: [...(row.history || [])].sort(byDate).map((h) => ({
      status: h.status,
      note: h.note,
      at: h.at,
      by: h.by_email,
    })),
    resolutionNotes: row.resolution_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRow(fields) {
  const map = {
    title: "title",
    description: "description",
    category: "category",
    priority: "priority",
    status: "status",
    zoneId: "zone_id",
    linkId: "link_id",
    clientId: "client_id",
    clientEmail: "client_email",
    clientName: "client_name",
    assignedTechId: "assigned_tech_id",
    resolutionNotes: "resolution_notes",
  };
  const row = {};
  for (const [key, column] of Object.entries(map)) {
    if (fields[key] !== undefined) row[column] = fields[key];
  }
  if (fields.coordinates) {
    row.lat = fields.coordinates.lat;
    row.lng = fields.coordinates.lng;
  }
  if (fields.rating) {
    row.rating_score = fields.rating.score;
    row.rating_comment = fields.rating.comment;
    row.rated_at = fields.rating.ratedAt;
    row.rated_by = fields.rating.ratedBy;
  }
  return row;
}

export async function list(db, { zoneId, status, linkId, clientEmail } = {}) {
  let query = db.from("tickets").select(SELECT).order("created_at", { ascending: false });
  if (zoneId) query = query.eq("zone_id", zoneId);
  if (status) query = query.eq("status", status);
  if (linkId) query = query.eq("link_id", linkId);
  if (clientEmail) query = query.eq("client_email", String(clientEmail).trim().toLowerCase());
  const { data, error } = await query;
  if (error) throw fromDbError(error, "Ticket");
  return data.map(toTicket);
}

export async function findById(db, idOrCode) {
  const id = parseTicketId(idOrCode);
  if (id === null) return null;
  const { data, error } = await db.from("tickets").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw fromDbError(error, "Ticket");
  return data ? toTicket(data) : null;
}

// Regresa el id numérico del ticket creado.
export async function create(db, fields) {
  const { data, error } = await db.from("tickets").insert(toRow(fields)).select("id").single();
  if (error) throw fromDbError(error, "Ticket");
  return data.id;
}

// Regresa true si el ticket existía.
export async function update(db, id, fields) {
  const { data, error } = await db.from("tickets").update(toRow(fields)).eq("id", id).select("id");
  if (error) throw fromDbError(error, "Ticket");
  return data.length > 0;
}

export async function remove(db, id) {
  const { data, error } = await db.from("tickets").delete().eq("id", id).select("id");
  if (error) throw fromDbError(error, "Ticket");
  return data.length > 0;
}

export async function addHistory(db, ticketId, { status, note, by }) {
  const { error } = await db
    .from("ticket_history")
    .insert({ ticket_id: ticketId, status, note, by_email: by ?? null });
  if (error) throw fromDbError(error, "Ticket history");
}

// Tickets abiertos por técnico, para el balanceo de carga en la asignación.
export async function openLoadByTechnician(db) {
  const { data, error } = await db
    .from("tickets")
    .select("assigned_tech_id")
    .in("status", OPEN_STATUSES);
  if (error) throw fromDbError(error, "Ticket");
  const load = new Map();
  for (const row of data) {
    if (row.assigned_tech_id) {
      load.set(row.assigned_tech_id, (load.get(row.assigned_tech_id) || 0) + 1);
    }
  }
  return load;
}
