// documentation: docs/backend/services.md
import { dbFor, clientsModel, ticketsModel } from "../models/index.js";
import { getDoubts } from "./doubts.service.js";
import { emitRealtimeEvent } from "../sockets/realtime.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";

export const CLIENT_STATUSES = ["ACTIVO", "MANTENIMIENTO", "SUSPENDIDO", "INACTIVO"];

function assertStatus(status) {
  if (status !== undefined && !CLIENT_STATUSES.includes(status)) {
    throw new ValidationError(`Invalid client status. Allowed: ${CLIENT_STATUSES.join(", ")}`);
  }
}

const isOpen = (t) => t.status !== "RESUELTO" && t.status !== "CANCELADO";

// Agrega a cada cliente sus tickets y dudas (mismo formato que usaba el panel admin)
function withActivity(client, tickets, doubts) {
  const email = client.email.toLowerCase();
  const clientTickets = tickets.filter(
    (t) => t.clientId === client.id || t.clientEmail?.toLowerCase() === email
  );
  const clientDoubts = doubts.filter((d) => d.email?.toLowerCase() === email);
  return {
    ...client,
    ticketCount: clientTickets.length,
    openTicketCount: clientTickets.filter(isOpen).length,
    doubtCount: clientDoubts.length,
    tickets: clientTickets,
    doubts: clientDoubts,
  };
}

export async function listClients(auth) {
  const db = dbFor(auth);
  const [clients, tickets] = await Promise.all([clientsModel.list(db), ticketsModel.list(db)]);
  const doubts = getDoubts();
  return clients.map((c) => withActivity(c, tickets, doubts));
}

export async function getClient(auth, id) {
  const db = dbFor(auth);
  const client = await clientsModel.findById(db, id);
  if (!client) throw new NotFoundError("Client not found");
  const tickets = await ticketsModel.list(db, { clientEmail: client.email });
  return withActivity(client, tickets, getDoubts());
}

export async function createClient(auth, dto) {
  assertStatus(dto.status);
  const client = await clientsModel.create(dbFor(auth), {
    name: dto.name.trim(),
    email: dto.email.trim(),
    company: dto.company?.trim() || null,
    phone: dto.phone?.trim() || null,
    zoneId: dto.zoneId || null,
    servicePlan: dto.servicePlan?.trim() || null,
    status: dto.status || "ACTIVO",
  });
  emitRealtimeEvent("client:created", { client });
  return client;
}

export async function updateClient(auth, id, dto) {
  assertStatus(dto.status);
  const fields = {};
  for (const [key, value] of Object.entries(dto)) {
    fields[key] = typeof value === "string" ? value.trim() : value;
  }
  if (Object.keys(fields).length === 0) {
    throw new ValidationError("No editable fields were provided");
  }
  const client = await clientsModel.update(dbFor(auth), id, fields);
  if (!client) throw new NotFoundError("Client not found");
  emitRealtimeEvent("client:updated", { client });
  return client;
}

// Baja definitiva. Sus tickets y enlaces se conservan sin cliente asociado.
export async function deleteClient(auth, id) {
  const db = dbFor(auth);
  const client = await clientsModel.findById(db, id);
  if (!client) throw new NotFoundError("Client not found");
  await clientsModel.remove(db, client.id);
  emitRealtimeEvent("client:deleted", { id: client.id });
  return { id: client.id, code: client.code };
}
