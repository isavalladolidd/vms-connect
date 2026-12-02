// Implementación en memoria de src/models/index.js para las pruebas.
// Respeta el mismo contrato (mismas funciones y formas de respuesta) y las
// reglas de la base que importan a los servicios: llaves únicas (409) y
// llaves foráneas (400). Así las pruebas no dependen de la red ni de Supabase.
import { ConflictError, ValidationError } from "../../src/utils/errors.js";

const clone = (v) => structuredClone(v);
const now = () => new Date().toISOString();

export function createMemoryModels() {
  const state = {
    zones: [
      { id: "zone-costa", code: "ZN-OAX-COSTA", name: "Costa", region: "Costa", center: { lat: 15.87, lng: -97.07 }, radiusKm: 45, description: "" },
      { id: "zone-valles", code: "ZN-OAX-VALLES", name: "Valles", region: "Valles", center: { lat: 17.07, lng: -96.72 }, radiusKm: 38, description: "" },
      { id: "zone-sierra", code: "ZN-OAX-SIERRA", name: "Sierra", region: "Sierra", center: { lat: 16.32, lng: -96.59 }, radiusKm: 55, description: "" },
    ],
    technicians: [
      { id: "tech-01", name: "Técnico Uno", email: "t1@vms.mx", role: "employee", specialty: "", zoneIds: ["zone-costa", "zone-valles"] },
      { id: "tech-02", name: "Técnico Dos", email: "t2@vms.mx", role: "employee", specialty: "", zoneIds: ["zone-valles"] },
      { id: "tech-03", name: "Técnico Tres", email: "t3@vms.mx", role: "employee", specialty: "", zoneIds: ["zone-costa", "zone-sierra"] },
    ],
    clients: [
      { id: 1, name: "Cliente Uno", company: "Empresa Uno", email: "cliente@prueba.mx", phone: null, zoneId: "zone-costa", servicePlan: null, status: "ACTIVO" },
    ],
    links: [
      { id: "link-costa-01", code: "TORRE-COSTA-01", name: "Torre Costa", type: "TORRE_MICROONDAS", zoneId: "zone-costa", clientId: 1, coordinates: { lat: 15.88, lng: -97.06 }, status: "OPERATIVO", frequencyGhz: "5.8 GHz", throughputMbps: 400, latencyMs: 4 },
    ],
    tickets: [],
    history: [],
    evidence: [],
    files: new Map(),
    ticketSeq: 1001,
    clientSeq: 2,
  };

  const zoneExists = (id) => state.zones.some((z) => z.id === id);
  const clientById = (id) => state.clients.find((c) => c.id === id) || null;
  const parseNum = (value, prefixes) => {
    const m = String(value ?? "").trim().match(new RegExp(`^(?:${prefixes})?0*(\\d+)$`, "i"));
    return m ? Number(m[1]) : null;
  };

  // ---- zonas y técnicos
  const zonesModel = {
    list: async () => clone(state.zones),
    findById: async (_db, id) => clone(state.zones.find((z) => z.id === id) || null),
  };
  const techniciansModel = { list: async () => clone(state.technicians) };

  // ---- enlaces
  const toLink = (l) => {
    const client = clientById(l.clientId);
    return clone({
      ...l,
      zoneName: state.zones.find((z) => z.id === l.zoneId)?.name ?? null,
      clientName: client?.company || client?.name || null,
    });
  };
  const checkLinkRefs = (f) => {
    if (f.zoneId !== undefined && !zoneExists(f.zoneId)) {
      throw new ValidationError("Link references a record that does not exist or is still in use");
    }
  };
  const linksModel = {
    list: async (_db, { zoneId, status } = {}) =>
      state.links.filter((l) => (!zoneId || l.zoneId === zoneId) && (!status || l.status === status)).map(toLink),
    findById: async (_db, id) => {
      const l = state.links.find((x) => x.id === id);
      return l ? toLink(l) : null;
    },
    create: async (_db, f) => {
      checkLinkRefs(f);
      if (state.links.some((l) => l.id === f.id || l.code === f.code)) throw new ConflictError("Link already exists");
      const link = { clientId: null, frequencyGhz: null, throughputMbps: null, latencyMs: null, ...f };
      state.links.push(link);
      return toLink(link);
    },
    update: async (_db, id, f) => {
      checkLinkRefs(f);
      const link = state.links.find((l) => l.id === id);
      if (!link) return null;
      Object.assign(link, f);
      return toLink(link);
    },
    remove: async (_db, id) => {
      const idx = state.links.findIndex((l) => l.id === id);
      if (idx === -1) return false;
      state.links.splice(idx, 1);
      state.tickets.forEach((t) => { if (t.linkId === id) t.linkId = null; });
      return true;
    },
  };

  // ---- clientes
  const toClient = (c) =>
    clone({
      ...c,
      code: `CL-${String(c.id).padStart(3, "0")}`,
      zoneName: state.zones.find((z) => z.id === c.zoneId)?.name ?? null,
      linkIds: state.links.filter((l) => l.clientId === c.id).map((l) => l.id),
    });
  const clientsModel = {
    parseClientId: (v) => parseNum(v, "CL-|cli-"),
    list: async () => state.clients.map(toClient),
    findById: async (_db, idOrCode) => {
      const c = clientById(parseNum(idOrCode, "CL-|cli-"));
      return c ? toClient(c) : null;
    },
    findByEmail: async (_db, email) => {
      const c = state.clients.find((x) => x.email === String(email).trim().toLowerCase());
      return c ? toClient(c) : null;
    },
    create: async (_db, f) => {
      const email = f.email.trim().toLowerCase();
      if (state.clients.some((c) => c.email === email)) throw new ConflictError("Client already exists");
      const client = { phone: null, company: null, zoneId: null, servicePlan: null, status: "ACTIVO", ...f, email, id: state.clientSeq++ };
      state.clients.push(client);
      return toClient(client);
    },
    update: async (_db, idOrCode, f) => {
      const c = clientById(parseNum(idOrCode, "CL-|cli-"));
      if (!c) return null;
      Object.assign(c, f, f.email ? { email: f.email.trim().toLowerCase() } : {});
      return toClient(c);
    },
    remove: async (_db, idOrCode) => {
      const id = parseNum(idOrCode, "CL-|cli-");
      const idx = state.clients.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      state.clients.splice(idx, 1);
      state.tickets.forEach((t) => { if (t.clientId === id) t.clientId = null; });
      state.links.forEach((l) => { if (l.clientId === id) l.clientId = null; });
      return true;
    },
  };

  // ---- tickets
  const toTicket = (t) => {
    const tech = state.technicians.find((x) => x.id === t.assignedTechId);
    return clone({
      ...t,
      code: `VMS-${t.id}`,
      zoneName: state.zones.find((z) => z.id === t.zoneId)?.name ?? null,
      linkName: state.links.find((l) => l.id === t.linkId)?.name || "Infraestructura General de Zona",
      assignedTechName: tech?.name ?? null,
      assignedTechEmail: tech?.email ?? null,
      history: state.history.filter((h) => h.ticketId === t.id).map(({ ticketId, ...h }) => h),
      evidence: state.evidence.filter((e) => e.ticketId === t.id).map(({ ticketId, ...e }) => e),
    });
  };
  const ticketsModel = {
    OPEN_STATUSES: ["CREADO", "EN PROCESO"],
    parseTicketId: (v) => parseNum(v, "VMS-|tkt-"),
    list: async (_db, { zoneId, status, linkId, clientEmail } = {}) =>
      state.tickets
        .filter((t) =>
          (!zoneId || t.zoneId === zoneId) &&
          (!status || t.status === status) &&
          (!linkId || t.linkId === linkId) &&
          (!clientEmail || t.clientEmail === String(clientEmail).toLowerCase()))
        .map(toTicket)
        .reverse(),
    findById: async (_db, idOrCode) => {
      const t = state.tickets.find((x) => x.id === parseNum(idOrCode, "VMS-|tkt-"));
      return t ? toTicket(t) : null;
    },
    create: async (_db, f) => {
      if (!zoneExists(f.zoneId)) throw new ValidationError("Ticket references a record that does not exist or is still in use");
      const ticket = {
        linkId: null, clientId: null, assignedTechId: null, coordinates: null,
        resolutionNotes: "", rating: null, createdAt: now(), updatedAt: now(),
        ...f, id: state.ticketSeq++,
      };
      state.tickets.push(ticket);
      return ticket.id;
    },
    update: async (_db, id, f) => {
      const t = state.tickets.find((x) => x.id === id);
      if (!t) return false;
      Object.assign(t, f, { updatedAt: now() });
      return true;
    },
    remove: async (_db, id) => {
      const idx = state.tickets.findIndex((x) => x.id === id);
      if (idx === -1) return false;
      state.tickets.splice(idx, 1);
      state.history = state.history.filter((h) => h.ticketId !== id);
      state.evidence = state.evidence.filter((e) => e.ticketId !== id);
      return true;
    },
    addHistory: async (_db, ticketId, { status, note, by }) => {
      state.history.push({ ticketId, status, note, at: now(), by: by ?? null });
    },
    openLoadByTechnician: async () => {
      const load = new Map();
      for (const t of state.tickets) {
        if (["CREADO", "EN PROCESO"].includes(t.status) && t.assignedTechId) {
          load.set(t.assignedTechId, (load.get(t.assignedTechId) || 0) + 1);
        }
      }
      return load;
    },
  };

  // ---- evidencia (Storage simulado)
  let evidenceSeq = 1;
  const evidenceModel = {
    BUCKET: "ticket-evidence",
    uploadFile: async (_db, path, buffer, contentType) => {
      state.files.set(path, { buffer, contentType });
      return path;
    },
    removeFiles: async (_db, paths) => {
      for (const p of paths || []) state.files.delete(p);
    },
    insert: async (_db, { ticketId, storagePath, contentType, sizeBytes, caption, uploadedBy }) => {
      const id = `ev-${evidenceSeq++}`;
      state.evidence.push({ id, ticketId, storagePath, contentType, sizeBytes, caption, uploadedBy, uploadedAt: now() });
      return id;
    },
    signUrls: async (_db, paths) =>
      new Map((paths || []).filter((p) => state.files.has(p)).map((p) => [p, `https://storage.test/signed/${p}?token=t`])),
  };

  return { dbFor: () => ({}), zonesModel, techniciansModel, linksModel, clientsModel, ticketsModel, evidenceModel, state };
}
