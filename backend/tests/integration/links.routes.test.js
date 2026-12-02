// Integración del CRUD de enlaces / torres.
import { jest } from "@jest/globals";
import { createMemoryModels } from "../helpers/memory-models.js";
import { supabaseClientMock, userServiceMock, CLIENT, ADMIN } from "../helpers/auth-mocks.js";

const models = createMemoryModels();
jest.unstable_mockModule("../../src/models/index.js", () => models);
jest.unstable_mockModule("../../src/clients/vms_supabase.js", supabaseClientMock);
jest.unstable_mockModule("../../src/services/user.js", userServiceMock);

const { default: request } = await import("supertest");
const { app } = await import("../../src/app.js");

const newLink = {
  code: "torre-huatulco-01",
  name: "Torre Huatulco",
  type: "TORRE_MICROONDAS",
  zoneId: "zone-costa",
  coordinates: { lat: 15.77, lng: -96.13 },
  throughputMbps: 300,
};

describe("CRUD /links", () => {
  test("POST crea el enlace (admin) con id derivado del código", async () => {
    const res = await request(app).post("/links").set(ADMIN).send(newLink);
    expect(res.status).toBe(201);
    expect(res.body.link).toMatchObject({ id: "link-torre-huatulco-01", code: "TORRE-HUATULCO-01", status: "OPERATIVO" });
  });

  test("POST valida: cliente 403, campos faltantes 400, zona inexistente 400, duplicado 409", async () => {
    expect((await request(app).post("/links").set(CLIENT).send(newLink)).status).toBe(403);
    expect((await request(app).post("/links").set(ADMIN).send({ ...newLink, name: "  " })).status).toBe(400);
    expect((await request(app).post("/links").set(ADMIN).send({ ...newLink, code: "X1", coordinates: undefined })).status).toBe(400);
    expect((await request(app).post("/links").set(ADMIN).send({ ...newLink, code: "X2", zoneId: "zone-x" })).status).toBe(400);
    expect((await request(app).post("/links").set(ADMIN).send(newLink)).status).toBe(409);
  });

  test("GET lista y detalle son públicos; 404 si no existe", async () => {
    const list = await request(app).get("/links?zoneId=zone-costa");
    expect(list.status).toBe(200);
    expect(list.body.links.every((l) => l.zoneId === "zone-costa")).toBe(true);
    expect((await request(app).get("/links/link-costa-01")).body.link.name).toBe("Torre Costa");
    expect((await request(app).get("/links/link-x")).status).toBe(404);
  });

  test("PATCH /links/:id edita (admin) y valida estado", async () => {
    const res = await request(app).patch("/links/link-costa-01").set(ADMIN).send({ name: "Torre Costa Norte", latencyMs: 3.5 });
    expect(res.status).toBe(200);
    expect(res.body.link).toMatchObject({ name: "Torre Costa Norte", latencyMs: 3.5 });
    expect((await request(app).patch("/links/link-costa-01").set(ADMIN).send({ status: "ROTO" })).status).toBe(400);
    expect((await request(app).patch("/links/link-costa-01").set(ADMIN).send({ latencyMs: "rápido" })).status).toBe(400);
  });

  test("PATCH /links/:id/status lo usa el dashboard con cualquier usuario autenticado", async () => {
    const res = await request(app).patch("/links/link-costa-01/status").set(CLIENT).send({ status: "DEGRADADO" });
    expect(res.status).toBe(200);
    expect(res.body.link.status).toBe("DEGRADADO");
  });

  test("DELETE borra el enlace (admin), sus tickets se conservan sin enlace, y 404 la segunda vez", async () => {
    const created = await request(app)
      .post("/tickets")
      .set(CLIENT)
      .send({ title: "Falla", description: "Sin enlace", linkId: "link-costa-01" });
    expect((await request(app).delete("/links/link-costa-01").set(CLIENT)).status).toBe(403);
    expect((await request(app).delete("/links/link-costa-01").set(ADMIN)).status).toBe(200);
    expect((await request(app).delete("/links/link-costa-01").set(ADMIN)).status).toBe(404);
    const ticket = await request(app).get(`/tickets/${created.body.ticket.id}`).set(CLIENT);
    expect(ticket.body.ticket.linkId).toBeNull();
  });
});
