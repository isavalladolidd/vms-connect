// Pruebas unitarias de la lógica de negocio de tickets (OperationsService).
// Cada prueba usa una instancia nueva para no compartir estado en memoria.
import { OperationsService } from "../../src/services/operations.js";

const caller = { email: "cliente@prueba.mx" };

describe("OperationsService · asignación de técnico por zona", () => {
  test("asigna al técnico de la zona con menos tickets abiertos", () => {
    const svc = new OperationsService();
    svc.tickets = []; // sin carga previa
    // tech-01 y tech-03 cubren zone-costa; cargamos a tech-01
    svc.tickets.push({ assignedTechId: "tech-01", status: "CREADO" });
    const tech = svc.assignTechnicianForZone("zone-costa");
    expect(tech.id).toBe("tech-03");
  });

  test("ignora tickets RESUELTO/CANCELADO al calcular la carga", () => {
    const svc = new OperationsService();
    svc.tickets = [
      { assignedTechId: "tech-03", status: "RESUELTO" },
      { assignedTechId: "tech-03", status: "CANCELADO" },
      { assignedTechId: "tech-01", status: "EN PROCESO" },
    ];
    expect(svc.assignTechnicianForZone("zone-costa").id).toBe("tech-03");
  });

  test("si la zona no tiene técnicos, usa a todos los técnicos como respaldo", () => {
    const svc = new OperationsService();
    svc.tickets = [];
    const tech = svc.assignTechnicianForZone("zona-inexistente");
    expect(svc.technicians.map((t) => t.id)).toContain(tech.id);
  });
});

describe("OperationsService · ciclo de vida del ticket", () => {
  test("createTicket crea el ticket en estado CREADO con historial y notificación", async () => {
    const svc = new OperationsService();
    const before = svc.tickets.length;
    const { ticket, notification } = await svc.createTicket(
      { title: "Sin señal", description: "La antena no enlaza", zoneId: "zone-sierra" },
      caller
    );
    expect(svc.tickets.length).toBe(before + 1);
    expect(ticket.status).toBe("CREADO");
    expect(ticket.zoneId).toBe("zone-sierra");
    expect(ticket.clientEmail).toBe(caller.email);
    expect(ticket.history).toHaveLength(1);
    expect(notification.event).toBe("CREADO");
  });

  test("updateTicketStatus rechaza un estado inválido", async () => {
    const svc = new OperationsService();
    const id = svc.tickets[0].id;
    await expect(
      svc.updateTicketStatus(id, { status: "TERMINADO" }, caller)
    ).rejects.toThrow(/Invalid status/);
  });

  test("updateTicketStatus regresa null si el ticket no existe", async () => {
    const svc = new OperationsService();
    expect(await svc.updateTicketStatus("tkt-404", { status: "RESUELTO" }, caller)).toBeNull();
  });

  test("rateTicket acepta los límites 1 y 5 y rechaza 0 y 6", () => {
    const svc = new OperationsService();
    const id = svc.tickets[0].id;
    expect(svc.rateTicket(id, { score: 1 }, caller).rating.score).toBe(1);
    expect(svc.rateTicket(id, { score: 5 }, caller).rating.score).toBe(5);
    expect(() => svc.rateTicket(id, { score: 0 }, caller)).toThrow();
    expect(() => svc.rateTicket(id, { score: 6 }, caller)).toThrow();
  });
});
