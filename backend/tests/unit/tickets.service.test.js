// Reglas de negocio del servicio de tickets, con la capa de datos en memoria.
import { jest } from "@jest/globals";
import { createMemoryModels } from "../helpers/memory-models.js";

const models = createMemoryModels();
jest.unstable_mockModule("../../src/models/index.js", () => models);
const svc = await import("../../src/services/tickets.service.js");

const auth = { accessToken: "t" };
const caller = { email: "cliente@prueba.mx" };
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const base = { title: "Sin señal", description: "La antena no enlaza", zoneId: "zone-sierra" };

describe("tickets.service", () => {
  test("createTicket guarda CREADO, asigna técnico de la zona, liga al cliente y registra historial", async () => {
    const { ticket, notification } = await svc.createTicket(auth, base, caller);
    expect(ticket.status).toBe("CREADO");
    expect(ticket.assignedTechId).toBe("tech-03"); // único técnico de zone-sierra
    expect(ticket.clientId).toBe(1); // cliente@prueba.mx existe en clients
    expect(ticket.history).toHaveLength(1);
    expect(notification.event).toBe("CREADO");
  });

  test("createTicket con linkId toma la zona del enlace", async () => {
    const { ticket } = await svc.createTicket(auth, { ...base, zoneId: undefined, linkId: "link-costa-01" }, caller);
    expect(ticket.zoneId).toBe("zone-costa");
    expect(ticket.linkName).toBe("Torre Costa");
  });

  test("createTicket rechaza zona o enlace inexistentes y prioridad inválida", async () => {
    await expect(svc.createTicket(auth, { ...base, zoneId: "zone-x" }, caller)).rejects.toMatchObject({ status: 400 });
    await expect(svc.createTicket(auth, { ...base, linkId: "link-x" }, caller)).rejects.toMatchObject({ status: 400 });
    await expect(svc.createTicket(auth, { ...base, priority: "URGENTISIMA" }, caller)).rejects.toMatchObject({ status: 400 });
  });

  test("con imagen inválida no se crea el ticket (validación antes de escribir)", async () => {
    const before = models.state.tickets.length;
    await expect(svc.createTicket(auth, { ...base, evidenceDataUrl: "no-es-imagen" }, caller)).rejects.toMatchObject({ status: 400 });
    expect(models.state.tickets.length).toBe(before);
  });

  test("la evidencia se sube a Storage y se regresa con URL firmada", async () => {
    const { ticket } = await svc.createTicket(auth, { ...base, evidenceDataUrl: PNG }, caller);
    expect(ticket.evidence).toHaveLength(1);
    expect(ticket.evidence[0].storagePath).toMatch(new RegExp(`^tickets/${ticket.id}/.+\\.png$`));
    expect(models.state.files.has(ticket.evidence[0].storagePath)).toBe(true);
    expect(ticket.evidence[0].url).toMatch(/^https:\/\/storage\.test\/signed\//);
  });

  test("updateTicketStatus rechaza estado inválido y técnico inexistente; 404 si no existe", async () => {
    const { ticket } = await svc.createTicket(auth, base, caller);
    await expect(svc.updateTicketStatus(auth, ticket.id, { status: "TERMINADO" }, caller)).rejects.toThrow(/Invalid status/);
    await expect(svc.updateTicketStatus(auth, ticket.id, { assignedTechId: "tech-99" }, caller)).rejects.toMatchObject({ status: 400 });
    await expect(svc.updateTicketStatus(auth, 999999, { status: "RESUELTO" }, caller)).rejects.toMatchObject({ status: 404 });
  });

  test("rateTicket acepta 1 y 5 y rechaza 0, 6 y decimales", async () => {
    const { ticket } = await svc.createTicket(auth, base, caller);
    expect((await svc.rateTicket(auth, ticket.id, { score: 1 }, caller)).rating.score).toBe(1);
    expect((await svc.rateTicket(auth, ticket.id, { score: 5 }, caller)).rating.score).toBe(5);
    for (const score of [0, 6, 4.5, "abc"]) {
      await expect(svc.rateTicket(auth, ticket.id, { score }, caller)).rejects.toMatchObject({ status: 400 });
    }
  });

  test("deleteTicket borra el ticket y sus archivos de Storage", async () => {
    const { ticket } = await svc.createTicket(auth, { ...base, evidenceDataUrl: PNG }, caller);
    const path = ticket.evidence[0].storagePath;
    await svc.deleteTicket(auth, ticket.id);
    expect(models.state.files.has(path)).toBe(false);
    await expect(svc.getTicket(auth, ticket.id)).rejects.toMatchObject({ status: 404 });
  });
});
