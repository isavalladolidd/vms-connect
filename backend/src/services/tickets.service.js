// documentation: docs/backend/services.md
import { randomUUID } from "node:crypto";
import {
  dbFor,
  ticketsModel,
  techniciansModel,
  zonesModel,
  linksModel,
  clientsModel,
  evidenceModel,
} from "../models/index.js";
import { sendTicketLifecycleEmail } from "./mailer.js";
import { emitRealtimeEvent } from "../sockets/realtime.js";
import { pickTechnician } from "./assignment.js";
import { parseImageDataUrl } from "./evidence-file.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";

export const TICKET_STATUSES = ["CREADO", "EN PROCESO", "RESUELTO", "CANCELADO"];
export const TICKET_PRIORITIES = ["BAJA", "MEDIA", "ALTA", "CRITICA"];

function assertPriority(priority) {
  if (priority !== undefined && !TICKET_PRIORITIES.includes(priority)) {
    throw new ValidationError(`Invalid priority. Allowed: ${TICKET_PRIORITIES.join(", ")}`);
  }
}

// Agrega una URL firmada a cada evidencia (flujo autorizado de lectura).
async function withEvidenceUrls(db, tickets) {
  const paths = tickets.flatMap((t) => t.evidence.map((ev) => ev.storagePath));
  const urls = await evidenceModel.signUrls(db, paths);
  for (const t of tickets) {
    for (const ev of t.evidence) {
      ev.url = urls.get(ev.storagePath) ?? null;
    }
  }
  return tickets;
}

async function loadTicket(db, id) {
  const ticket = await ticketsModel.findById(db, id);
  if (!ticket) throw new NotFoundError("Ticket not found");
  return ticket;
}

async function loadTicketWithUrls(db, id) {
  const [ticket] = await withEvidenceUrls(db, [await loadTicket(db, id)]);
  return ticket;
}

// Sube el archivo a Storage y guarda la referencia. Si falla el registro en la
// base, borra el archivo para no dejar huérfanos.
async function storeEvidence(db, ticketId, file, caption, uploadedBy) {
  const storagePath = `tickets/${ticketId}/${randomUUID()}.${file.ext}`;
  await evidenceModel.uploadFile(db, storagePath, file.buffer, file.contentType);
  try {
    return await evidenceModel.insert(db, {
      ticketId,
      storagePath,
      contentType: file.contentType,
      sizeBytes: file.sizeBytes,
      caption,
      uploadedBy,
    });
  } catch (err) {
    await evidenceModel.removeFiles(db, [storagePath]).catch(() => {});
    throw err;
  }
}

async function resolveZoneAndLink(db, { zoneId, linkId }) {
  let link = null;
  if (linkId) {
    link = await linksModel.findById(db, linkId);
    if (!link) throw new ValidationError("linkId does not exist");
  }
  const zones = await zonesModel.list(db);
  const wantedZoneId = zoneId || link?.zoneId;
  const zone = wantedZoneId ? zones.find((z) => z.id === wantedZoneId) : zones[0];
  if (!zone) throw new ValidationError("zoneId does not exist");
  return { zone, link };
}

export async function listTickets(auth, filters) {
  const db = dbFor(auth);
  return withEvidenceUrls(db, await ticketsModel.list(db, filters));
}

export async function getTicket(auth, id) {
  return loadTicketWithUrls(dbFor(auth), id);
}

export async function createTicket(auth, dto, caller) {
  const db = dbFor(auth);
  assertPriority(dto.priority);
  // Se valida la imagen antes de escribir nada en la base
  const file = dto.evidenceDataUrl ? parseImageDataUrl(dto.evidenceDataUrl) : null;

  const { zone, link } = await resolveZoneAndLink(db, dto);
  const [technicians, load] = await Promise.all([
    techniciansModel.list(db),
    ticketsModel.openLoadByTechnician(db),
  ]);
  const tech = pickTechnician(technicians, zone.id, load);

  const clientEmail = (caller?.email || dto.clientEmail || "cliente@vmicrosistemas.mx").trim().toLowerCase();
  const client = await clientsModel.findByEmail(db, clientEmail);

  const id = await ticketsModel.create(db, {
    title: dto.title.trim(),
    description: dto.description.trim(),
    category: dto.category || "ENLACE_MICROONDAS",
    priority: dto.priority || "MEDIA",
    status: "CREADO",
    zoneId: zone.id,
    linkId: link?.id ?? null,
    clientId: client?.id ?? null,
    clientEmail,
    clientName: dto.clientName?.trim() || client?.name || clientEmail.split("@")[0],
    assignedTechId: tech?.id ?? null,
    coordinates: dto.coordinates || link?.coordinates || zone.center,
  });

  await ticketsModel.addHistory(db, id, {
    status: "CREADO",
    note: tech
      ? `Ticket registrado y asignado automáticamente por zona (${zone.code}) a ${tech.name}.`
      : `Ticket registrado en zona ${zone.code}; sin técnico disponible.`,
    by: clientEmail,
  });

  if (file) {
    await storeEvidence(db, id, file, dto.evidenceCaption || "Evidencia fotográfica adjunta al reporte", clientEmail);
  }

  const ticket = await loadTicketWithUrls(db, id);
  const notification = await sendTicketLifecycleEmail({
    to: clientEmail,
    event: "CREADO",
    ticket,
    technician: tech,
  });
  emitRealtimeEvent("ticket:created", { ticket, notification });
  return { ticket, notification };
}

export async function updateTicket(auth, id, dto, caller) {
  const db = dbFor(auth);
  assertPriority(dto.priority);
  const current = await loadTicket(db, id);

  const patch = {};
  for (const key of ["title", "description", "category"]) {
    if (dto[key] !== undefined) patch[key] = dto[key].trim();
  }
  if (dto.priority !== undefined) patch.priority = dto.priority;
  if (dto.coordinates !== undefined) patch.coordinates = dto.coordinates;
  if (dto.zoneId !== undefined || dto.linkId !== undefined) {
    const { zone, link } = await resolveZoneAndLink(db, {
      zoneId: dto.zoneId ?? (dto.linkId ? undefined : current.zoneId),
      linkId: dto.linkId,
    });
    patch.zoneId = zone.id;
    if (dto.linkId !== undefined) patch.linkId = link?.id ?? null;
  }

  const changed = Object.keys(patch);
  if (changed.length === 0) {
    throw new ValidationError("No editable fields were provided");
  }

  await ticketsModel.update(db, current.id, patch);
  await ticketsModel.addHistory(db, current.id, {
    status: current.status,
    note: `Ticket editado (${changed.join(", ")}).`,
    by: caller?.email ?? null,
  });

  const ticket = await loadTicketWithUrls(db, current.id);
  emitRealtimeEvent("ticket:updated", { ticket });
  return ticket;
}

export async function updateTicketStatus(auth, id, { status, resolutionNotes, assignedTechId }, caller) {
  const db = dbFor(auth);
  if (status !== undefined && !TICKET_STATUSES.includes(status)) {
    throw new ValidationError(`Invalid status. Allowed: ${TICKET_STATUSES.join(", ")}`);
  }
  const current = await loadTicket(db, id);

  const patch = {};
  if (assignedTechId) {
    const technicians = await techniciansModel.list(db);
    if (!technicians.some((t) => t.id === assignedTechId)) {
      throw new ValidationError("assignedTechId does not exist");
    }
    patch.assignedTechId = assignedTechId;
  }
  if (status) patch.status = status;
  if (typeof resolutionNotes === "string") patch.resolutionNotes = resolutionNotes.trim();

  await ticketsModel.update(db, current.id, patch);
  const newStatus = status || current.status;
  await ticketsModel.addHistory(db, current.id, {
    status: newStatus,
    note:
      resolutionNotes?.trim() ||
      `Estado actualizado a ${newStatus} por ${caller?.email || current.assignedTechName || "sistema"}`,
    by: caller?.email || current.assignedTechEmail,
  });

  const ticket = await loadTicketWithUrls(db, current.id);
  const notification = await sendTicketLifecycleEmail({
    to: ticket.clientEmail,
    event: ticket.status,
    ticket,
  });
  emitRealtimeEvent("ticket:updated", { ticket, notification });
  return { ticket, notification };
}

export async function deleteTicket(auth, id) {
  const db = dbFor(auth);
  const ticket = await loadTicket(db, id);
  await ticketsModel.remove(db, ticket.id);
  // La base borra en cascada historial y referencias; aquí se borran los archivos
  try {
    await evidenceModel.removeFiles(db, ticket.evidence.map((ev) => ev.storagePath));
  } catch (err) {
    console.warn(`Ticket ${ticket.code} deleted but its files could not be removed:`, err.message);
  }
  emitRealtimeEvent("ticket:deleted", { id: ticket.id, code: ticket.code });
  return { id: ticket.id, code: ticket.code };
}

export async function addTicketEvidence(auth, id, { dataUrl, caption }, caller) {
  const db = dbFor(auth);
  const file = parseImageDataUrl(dataUrl);
  const current = await loadTicket(db, id);
  const uploadedBy = caller?.email || current.clientEmail;
  const finalCaption = caption?.trim() || "Evidencia fotográfica de campo";

  const evidenceId = await storeEvidence(db, current.id, file, finalCaption, uploadedBy);
  await ticketsModel.addHistory(db, current.id, {
    status: current.status,
    note: `Evidencia fotográfica adjuntada: "${finalCaption}"`,
    by: uploadedBy,
  });

  const ticket = await loadTicketWithUrls(db, current.id);
  emitRealtimeEvent("ticket:updated", { ticket });
  return { ticket, evidence: ticket.evidence.find((ev) => ev.id === evidenceId) };
}

export async function listTicketEvidence(auth, id) {
  const ticket = await loadTicketWithUrls(dbFor(auth), id);
  return ticket.evidence;
}

export async function rateTicket(auth, id, { score, comment }, caller) {
  const db = dbFor(auth);
  const numericScore = Number(score);
  if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 5) {
    throw new ValidationError("Rating score must be an integer between 1 and 5");
  }
  const current = await loadTicket(db, id);
  const by = caller?.email || current.clientEmail;

  await ticketsModel.update(db, current.id, {
    rating: {
      score: numericScore,
      comment: (typeof comment === "string" && comment.trim()) || "Servicio confirmado por el cliente.",
      ratedAt: new Date().toISOString(),
      ratedBy: by,
    },
  });
  await ticketsModel.addHistory(db, current.id, {
    status: current.status,
    note: `Cliente calificó el servicio con ${numericScore}/5 estrellas.`,
    by,
  });

  const ticket = await loadTicketWithUrls(db, current.id);
  emitRealtimeEvent("ticket:updated", { ticket });
  return ticket;
}
