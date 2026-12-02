// documentation: docs/backend/database.md
// Verificación de persistencia pedida en la retroalimentación:
// crear un ticket, detener la API, iniciarla otra vez y consultar el mismo ticket.
//
// Uso (desde backend/):
//   E2E_EMAIL=usuario@correo.mx E2E_PASSWORD=secreto npm run verify:persistence
// Usa las variables de backend/.env (o ENV_FILE=ruta) para levantar la API.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import process from "node:process";

const ENV_FILE = process.env.ENV_FILE || ".env";
const PORT = process.env.E2E_PORT || "4999";
const BASE = `http://localhost:${PORT}`;
const { E2E_EMAIL, E2E_PASSWORD } = process.env;

if (!E2E_EMAIL || !E2E_PASSWORD) {
  console.error("Define E2E_EMAIL y E2E_PASSWORD (un usuario existente en Supabase Auth).");
  process.exit(1);
}
if (!existsSync(ENV_FILE)) {
  console.error(`No existe ${ENV_FILE}. Copia .env.example a .env y llénalo.`);
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function startApi() {
  const child = spawn(process.execPath, [`--env-file=${ENV_FILE}`, "src/app.js"], {
    env: { ...process.env, PORT },
    stdio: "ignore",
  });
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(`${BASE}/zones`)).ok) return child;
    } catch {
      // todavía no escucha
    }
    await sleep(250);
  }
  child.kill();
  throw new Error("La API no arrancó");
}

async function stopApi(child) {
  child.kill("SIGTERM");
  await new Promise((r) => child.once("exit", r));
}

async function call(method, path, { token, body, clientKey } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(clientKey ? { Authorization: `Bearer ${clientKey}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const envText = (await import("node:fs")).readFileSync(ENV_FILE, "utf8");
const clientKey = envText.match(/^SUPER_SECRET_KEY=(.*)$/m)?.[1]?.trim();

let api = await startApi();
console.log(`1. API iniciada en ${BASE}`);

const login = await call("POST", "/auth/login", { clientKey, body: { email: E2E_EMAIL, password: E2E_PASSWORD } });
if (login.status !== 200) {
  await stopApi(api);
  console.error("Login falló:", login.status, login.body);
  process.exit(1);
}
const token = login.body.access_token;

const created = await call("POST", "/tickets", {
  token,
  body: {
    title: `Prueba de persistencia ${new Date().toISOString()}`,
    description: "Ticket creado por scripts/verify-persistence.mjs",
    zoneId: "zone-costa",
  },
});
if (created.status !== 201) {
  await stopApi(api);
  console.error("No se pudo crear el ticket:", created.status, created.body);
  process.exit(1);
}
const { id, code, title } = created.body.ticket;
console.log(`2. POST /tickets -> ${created.status} (${code})`);

await stopApi(api);
const down = await fetch(`${BASE}/zones`).then(() => "sigue arriba", () => "detenida");
console.log(`3. API ${down}`);

api = await startApi();
console.log("4. API iniciada otra vez");

const fetched = await call("GET", `/tickets/${id}`, { token });
await stopApi(api);

const ok = fetched.status === 200 && fetched.body?.ticket?.code === code && fetched.body.ticket.title === title;
console.log(`5. GET /tickets/${id} -> ${fetched.status} ${fetched.body?.ticket?.code ?? ""}`);
console.log(ok ? "PASS: el ticket sigue en Supabase después del reinicio" : "FAIL: el ticket no se recuperó");
process.exit(ok ? 0 : 1);
