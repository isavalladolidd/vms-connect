// Pruebas de integración (Supertest) del feature "Gestión de tickets".
// Se simula Supabase Auth para no depender de la red: el token "valid-token"
// representa a un usuario autenticado y cualquier otro token es rechazado.
import { jest } from "@jest/globals";

jest.unstable_mockModule("../../src/clients/vms_supabase.js", () => {
  const supabase = {
    auth: {
      getUser: jest.fn(async (token) =>
        token === "valid-token"
          ? { data: { user: { id: "u-1", email: "cliente@prueba.mx" } }, error: null }
          : { data: { user: null }, error: { message: "invalid JWT" } }
      ),
    },
  };
  return { default: supabase, createUserClient: jest.fn() };
});

const { default: request } = await import("supertest");
const { app } = await import("../../src/app.js");

const AUTH = { Authorization: "Bearer valid-token" };
const validTicket = {
  title: "Enlace caído en Tonameca",
  description: "Sin servicio desde las 8:00",
  zoneId: "zone-costa",
};

describe("POST /tickets", () => {
  // 1. Happy path
  test("HAPPY: crea el ticket (201), lo asigna por zona y se puede consultar después", async () => {
    const res = await request(app).post("/tickets").set(AUTH).send(validTicket);
    expect(res.status).toBe(201);
    expect(res.body.ticket.status).toBe("CREADO");
    expect(res.body.ticket.zoneId).toBe("zone-costa");
    expect(res.body.ticket.assignedTechId).toBeTruthy();
    expect(res.body.notification.event).toBe("CREADO");

    const get = await request(app).get(`/tickets/${res.body.ticket.id}`).set(AUTH);
    expect(get.status).toBe(200);
    expect(get.body.ticket.title).toBe(validTicket.title);
  });

  // 2. Error case
  test("ERROR: sin token de autenticación responde 401", async () => {
    const res = await request(app).post("/tickets").send(validTicket);
    expect(res.status).toBe(401);
    const bad = await request(app)
      .post("/tickets")
      .set({ Authorization: "Bearer token-falso" })
      .send(validTicket);
    expect(bad.status).toBe(401);
  });

  // 3. Error case
  test("ERROR: sin title o description responde 400", async () => {
    const res = await request(app)
      .post("/tickets")
      .set(AUTH)
      .send({ description: "falta el título" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/title and description are required/);
  });

  // 4. Edge case (regresión: antes se creaba un ticket con título vacío)
  test("EDGE: title o description con solo espacios se rechaza con 400", async () => {
    const res = await request(app)
      .post("/tickets")
      .set(AUTH)
      .send({ title: "   ", description: "   " });
    expect(res.status).toBe(400);
  });

  // 5. Edge case (regresión: antes un title numérico provocaba un 500)
  test("EDGE: title con tipo incorrecto (número) se rechaza con 400 y no con 500", async () => {
    const res = await request(app)
      .post("/tickets")
      .set(AUTH)
      .send({ title: 12345, description: "tipo incorrecto" });
    expect(res.status).toBe(400);
  });
});

describe("PATCH /tickets/:id/status y POST /tickets/:id/rating", () => {
  test("actualiza el estado a RESUELTO y lo registra en el historial", async () => {
    const created = await request(app).post("/tickets").set(AUTH).send(validTicket);
    const id = created.body.ticket.id;
    const res = await request(app)
      .patch(`/tickets/${id}/status`)
      .set(AUTH)
      .send({ status: "RESUELTO", resolutionNotes: "Se realineó la antena" });
    expect(res.status).toBe(200);
    expect(res.body.ticket.status).toBe("RESUELTO");
    expect(res.body.ticket.history.at(-1).status).toBe("RESUELTO");
  });

  test("estado inválido responde 400 y ticket inexistente responde 404", async () => {
    const created = await request(app).post("/tickets").set(AUTH).send(validTicket);
    const invalid = await request(app)
      .patch(`/tickets/${created.body.ticket.id}/status`)
      .set(AUTH)
      .send({ status: "TERMINADO" });
    expect(invalid.status).toBe(400);
    const missing = await request(app)
      .patch("/tickets/tkt-404/status")
      .set(AUTH)
      .send({ status: "RESUELTO" });
    expect(missing.status).toBe(404);
  });

  test("calificación fuera de rango (6) responde 400", async () => {
    const created = await request(app).post("/tickets").set(AUTH).send(validTicket);
    const res = await request(app)
      .post(`/tickets/${created.body.ticket.id}/rating`)
      .set(AUTH)
      .send({ score: 6 });
    expect(res.status).toBe(400);
  });
});
