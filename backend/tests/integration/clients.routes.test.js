// Integración del CRUD de clientes (solo administradores).
import { jest } from "@jest/globals";
import { createMemoryModels } from "../helpers/memory-models.js";
import { supabaseClientMock, userServiceMock, CLIENT, ADMIN } from "../helpers/auth-mocks.js";

const models = createMemoryModels();
jest.unstable_mockModule("../../src/models/index.js", () => models);
jest.unstable_mockModule("../../src/clients/vms_supabase.js", supabaseClientMock);
jest.unstable_mockModule("../../src/services/user.js", userServiceMock);

const { default: request } = await import("supertest");
const { app } = await import("../../src/app.js");

describe("CRUD /clients", () => {
  test("un usuario sin rol admin recibe 403 en todas las operaciones", async () => {
    expect((await request(app).get("/clients").set(CLIENT)).status).toBe(403);
    expect((await request(app).post("/clients").set(CLIENT).send({ name: "x", email: "x@y.mx" })).status).toBe(403);
    expect((await request(app).delete("/clients/1").set(CLIENT)).status).toBe(403);
  });

  test("POST crea el cliente con código CL-### y email normalizado", async () => {
    const res = await request(app)
      .post("/clients")
      .set(ADMIN)
      .send({ name: "Hotel Mirador", email: "Ops@Mirador.MX", zoneId: "zone-costa" });
    expect(res.status).toBe(201);
    expect(res.body.client).toMatchObject({ code: "CL-002", email: "ops@mirador.mx", status: "ACTIVO" });
  });

  test("POST valida: faltantes 400, email inválido 400, estado inválido 400, duplicado 409", async () => {
    expect((await request(app).post("/clients").set(ADMIN).send({ name: "x" })).status).toBe(400);
    expect((await request(app).post("/clients").set(ADMIN).send({ name: "x", email: "no-es-email" })).status).toBe(400);
    expect((await request(app).post("/clients").set(ADMIN).send({ name: "x", email: "a@b.mx", status: "FELIZ" })).status).toBe(400);
    expect((await request(app).post("/clients").set(ADMIN).send({ name: "x", email: "cliente@prueba.mx" })).status).toBe(409);
  });

  test("GET lista con actividad y detalle por id o código", async () => {
    const list = await request(app).get("/clients").set(ADMIN);
    expect(list.status).toBe(200);
    expect(list.body.clients[0]).toHaveProperty("ticketCount");
    expect((await request(app).get("/clients/CL-001").set(ADMIN)).body.client.email).toBe("cliente@prueba.mx");
    expect((await request(app).get("/clients/999").set(ADMIN)).status).toBe(404);
  });

  test("PATCH actualiza y valida", async () => {
    const res = await request(app).patch("/clients/1").set(ADMIN).send({ phone: "+52 958 000 0000", status: "SUSPENDIDO" });
    expect(res.status).toBe(200);
    expect(res.body.client).toMatchObject({ phone: "+52 958 000 0000", status: "SUSPENDIDO" });
    expect((await request(app).patch("/clients/1").set(ADMIN).send({})).status).toBe(400);
    expect((await request(app).patch("/clients/999").set(ADMIN).send({ phone: "1" })).status).toBe(404);
  });

  test("DELETE da de baja al cliente y 404 la segunda vez", async () => {
    const created = await request(app).post("/clients").set(ADMIN).send({ name: "Temporal", email: "tmp@cliente.mx" });
    const url = `/clients/${created.body.client.code}`;
    const del = await request(app).delete(url).set(ADMIN);
    expect(del.status).toBe(200);
    expect(del.body.deleted).toBe(true);
    expect((await request(app).delete(url).set(ADMIN)).status).toBe(404);
  });
});

describe("Autorización por rol", () => {
  test("user_metadata editable por el usuario no otorga permisos de admin", async () => {
    const { default: supabase } = await import("../../src/clients/vms_supabase.js");
    supabase.auth.getUser.mockResolvedValueOnce({
      data: { user: { id: "u-9", email: "atacante@prueba.mx", user_metadata: { user_rol: "admin", role: "admin" } } },
      error: null,
    });
    const res = await request(app).get("/clients").set({ Authorization: "Bearer cualquier-token" });
    expect(res.status).toBe(403);
  });
});
