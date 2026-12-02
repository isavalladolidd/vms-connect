// Integración (Supertest) del feature "Gestión de tickets" sobre la app real de
// Express. Se simulan Supabase Auth y la capa de datos (models) en memoria.
import { jest } from "@jest/globals";
import { createMemoryModels } from "../helpers/memory-models.js";
import { supabaseClientMock, userServiceMock, CLIENT, ADMIN } from "../helpers/auth-mocks.js";

const models = createMemoryModels();
jest.unstable_mockModule("../../src/models/index.js", () => models);
jest.unstable_mockModule("../../src/clients/vms_supabase.js", supabaseClientMock);
jest.unstable_mockModule("../../src/services/user.js", userServiceMock);

const { default: request } = await import("supertest");
const { app } = await import("../../src/app.js");

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const validTicket = {
  title: "Enlace caído en Tonameca",
  description: "Sin servicio desde las 8:00",
  zoneId: "zone-costa",
};
const createTicket = (body = validTicket) => request(app).post("/tickets").set(CLIENT).send(body);

describe("POST /tickets (casos de QA del reporte)", () => {
  // 1. Happy path
  test("HAPPY: crea el ticket (201), lo asigna por zona y se puede consultar después", async () => {
    const res = await createTicket();
    expect(res.status).toBe(201);
    expect(res.body.ticket.status).toBe("CREADO");
    expect(res.body.ticket.zoneId).toBe("zone-costa");
    expect(res.body.ticket.assignedTechId).toBeTruthy();
    expect(res.body.notification.event).toBe("CREADO");

    const get = await request(app).get(`/tickets/${res.body.ticket.id}`).set(CLIENT);
    expect(get.status).toBe(200);
    expect(get.body.ticket.title).toBe(validTicket.title);
  });

  // 2. Error
  test("ERROR: sin token o con token falso responde 401", async () => {
    expect((await request(app).post("/tickets").send(validTicket)).status).toBe(401);
    const bad = await request(app).post("/tickets").set({ Authorization: "Bearer token-falso" }).send(validTicket);
    expect(bad.status).toBe(401);
  });

  // 3. Error
  test("ERROR: sin title o con title vacío responde 400", async () => {
    for (const body of [{ description: "falta el título" }, { title: "", description: "vacío" }]) {
      const res = await createTicket(body);
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/title and description are required/);
    }
  });

  // 4. Edge (regresión: antes respondía 201 y creaba un ticket vacío)
  test("EDGE: title o description con solo espacios se rechaza con 400", async () => {
    const before = models.state.tickets.length;
    expect((await createTicket({ title: "   ", description: "   " })).status).toBe(400);
    expect(models.state.tickets.length).toBe(before);
  });

  // 5. Edge (regresión: antes respondía 500)
  test("EDGE: title numérico se rechaza con 400 y no con 500", async () => {
    expect((await createTicket({ title: 12345, description: "tipo incorrecto" })).status).toBe(400);
  });
});

describe("CRUD de tickets", () => {
  test("GET /tickets lista con métricas y filtra por estado", async () => {
    await createTicket();
    const res = await request(app).get("/tickets?status=CREADO").set(CLIENT);
    expect(res.status).toBe(200);
    expect(res.body.tickets.length).toBeGreaterThan(0);
    expect(res.body.tickets.every((t) => t.status === "CREADO")).toBe(true);
    expect(res.body.metrics.totalTickets).toBe(models.state.tickets.length);
  });

  test("GET /tickets/:id acepta id o código VMS y responde 404 si no existe", async () => {
    const { body } = await createTicket();
    expect((await request(app).get(`/tickets/${body.ticket.code}`).set(CLIENT)).status).toBe(200);
    expect((await request(app).get("/tickets/VMS-999999").set(CLIENT)).status).toBe(404);
    expect((await request(app).get("/tickets/no-existe").set(CLIENT)).status).toBe(404);
  });

  test("PATCH /tickets/:id edita campos y lo registra en el historial", async () => {
    const { body } = await createTicket();
    const res = await request(app)
      .patch(`/tickets/${body.ticket.id}`)
      .set(CLIENT)
      .send({ title: "Título corregido", priority: "ALTA" });
    expect(res.status).toBe(200);
    expect(res.body.ticket.title).toBe("Título corregido");
    expect(res.body.ticket.priority).toBe("ALTA");
    expect(res.body.ticket.history.at(-1).note).toMatch(/Ticket editado/);
  });

  test("PATCH /tickets/:id valida la entrada", async () => {
    const { body } = await createTicket();
    const url = `/tickets/${body.ticket.id}`;
    expect((await request(app).patch(url).set(CLIENT).send({ title: "  " })).status).toBe(400);
    expect((await request(app).patch(url).set(CLIENT).send({ priority: "MUCHA" })).status).toBe(400);
    expect((await request(app).patch(url).set(CLIENT).send({})).status).toBe(400);
    expect((await request(app).patch("/tickets/999999").set(CLIENT).send({ title: "x" })).status).toBe(404);
  });

  test("PATCH /tickets/:id/status cambia a RESUELTO; estado inválido 400; inexistente 404", async () => {
    const { body } = await createTicket();
    const ok = await request(app)
      .patch(`/tickets/${body.ticket.id}/status`)
      .set(CLIENT)
      .send({ status: "RESUELTO", resolutionNotes: "Se realineó la antena" });
    expect(ok.status).toBe(200);
    expect(ok.body.ticket.status).toBe("RESUELTO");
    expect(ok.body.ticket.history.at(-1).status).toBe("RESUELTO");

    const invalid = await request(app).patch(`/tickets/${body.ticket.id}/status`).set(CLIENT).send({ status: "TERMINADO" });
    expect(invalid.status).toBe(400);
    const missing = await request(app).patch("/tickets/999999/status").set(CLIENT).send({ status: "RESUELTO" });
    expect(missing.status).toBe(404);
  });

  test("POST /tickets/:id/rating: 6 responde 400 y 5 responde 200", async () => {
    const { body } = await createTicket();
    const url = `/tickets/${body.ticket.id}/rating`;
    expect((await request(app).post(url).set(CLIENT).send({ score: 6 })).status).toBe(400);
    const ok = await request(app).post(url).set(CLIENT).send({ score: 5, comment: "Excelente" });
    expect(ok.status).toBe(200);
    expect(ok.body.ticket.rating.score).toBe(5);
  });

  test("DELETE /tickets/:id solo para admin (403 cliente), 200 admin y 404 la segunda vez", async () => {
    const { body } = await createTicket();
    const url = `/tickets/${body.ticket.id}`;
    expect((await request(app).delete(url).set(CLIENT)).status).toBe(403);
    const del = await request(app).delete(url).set(ADMIN);
    expect(del.status).toBe(200);
    expect(del.body).toMatchObject({ deleted: true, id: body.ticket.id });
    expect((await request(app).delete(url).set(ADMIN)).status).toBe(404);
  });
});

describe("Evidencia en Storage", () => {
  test("POST /tickets/:id/evidence sube la imagen y GET la regresa con URL firmada", async () => {
    const { body } = await createTicket();
    const up = await request(app)
      .post(`/tickets/${body.ticket.id}/evidence`)
      .set(CLIENT)
      .send({ dataUrl: PNG, caption: "Antena" });
    expect(up.status).toBe(201);
    expect(up.body.evidence.storagePath).toMatch(/^tickets\/\d+\/.+\.png$/);
    expect(up.body.evidence.url).toMatch(/signed/);

    const list = await request(app).get(`/tickets/${body.ticket.id}/evidence`).set(CLIENT);
    expect(list.status).toBe(200);
    expect(list.body.evidence).toHaveLength(1);
  });

  test("sin sesión no se puede ver la evidencia (401)", async () => {
    const { body } = await createTicket();
    expect((await request(app).get(`/tickets/${body.ticket.id}/evidence`)).status).toBe(401);
  });

  test("rechaza archivos que no son imagen (400)", async () => {
    const { body } = await createTicket();
    const res = await request(app)
      .post(`/tickets/${body.ticket.id}/evidence`)
      .set(CLIENT)
      .send({ dataUrl: "data:text/plain;base64,aG9sYQ==" });
    expect(res.status).toBe(400);
  });
});

describe("Compatibilidad con los formularios del frontend", () => {
  test("campos opcionales vacíos (\"\") se ignoran al crear en lugar de responder 400", async () => {
    const res = await createTicket({ ...validTicket, linkId: "", category: "", evidenceCaption: "" });
    expect(res.status).toBe(201);
    expect(res.body.ticket.linkId).toBeNull();
    expect(res.body.ticket.category).toBe("ENLACE_MICROONDAS");
  });
});
