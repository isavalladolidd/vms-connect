// documentation: docs/backend/services.md
// Lectura de zonas y técnicos. El CRUD de zonas (POST/PATCH/DELETE) está
// pendiente y asignado a Isabel.
import { dbFor, zonesModel, techniciansModel, linksModel, ticketsModel } from "../models/index.js";

export async function listZones(auth) {
  const db = dbFor(auth);
  const [zones, technicians, links, load] = await Promise.all([
    zonesModel.list(db),
    techniciansModel.list(db),
    linksModel.list(db),
    openTicketsByZone(db),
  ]);
  return zones.map((zone) => ({
    ...zone,
    technicians: technicians.filter((t) => t.zoneIds.includes(zone.id)),
    linkCount: links.filter((l) => l.zoneId === zone.id).length,
    openTicketCount: load.get(zone.id) || 0,
  }));
}

async function openTicketsByZone(db) {
  // Sin sesión RLS no deja leer tickets: la lista llega vacía y el conteo queda en 0
  const tickets = await ticketsModel.list(db);
  const load = new Map();
  for (const t of tickets) {
    if (t.status === "CREADO" || t.status === "EN PROCESO") {
      load.set(t.zoneId, (load.get(t.zoneId) || 0) + 1);
    }
  }
  return load;
}

export async function listTechnicians(auth) {
  const db = dbFor(auth);
  const [technicians, load] = await Promise.all([
    techniciansModel.list(db),
    ticketsModel.openLoadByTechnician(db),
  ]);
  return technicians.map((t) => ({ ...t, activeTickets: load.get(t.id) || 0 }));
}
