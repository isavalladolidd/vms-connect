// documentation: docs/backend/services.md
// Dudas / consultas del sitio web. TODAVÍA en memoria (models/memory.model.js);
// su persistencia en Supabase está pendiente y asignada a Isabel.
import store from "../models/memory.model.js";
import { emitRealtimeEvent } from "../sockets/realtime.js";

const findIndex = (id) => store.doubts.findIndex((d) => d.id === id || d.code === id);

export function getDoubts({ status } = {}) {
  return store.doubts.filter((d) => !status || d.status === status);
}

export function createDoubt(payload) {
  const seq = store.doubtSeq++;
  const now = new Date().toISOString();
  const doubt = {
    id: `dbt-${seq}`,
    code: `CON-${seq}`,
    clientName: (payload.clientName || payload.name || "Visitante Web").trim(),
    company: (payload.company || "Particular").trim(),
    email: (payload.email || "contacto@cliente.mx").trim(),
    phone: (payload.phone || "No especificado").trim(),
    serviceId: payload.serviceId || "redes-telecom",
    serviceTitle: payload.serviceTitle || "Consulta General",
    question: (payload.question || payload.details || "").trim(),
    status: "PENDIENTE",
    answer: "",
    createdAt: now,
    updatedAt: now,
  };
  store.doubts.unshift(doubt);
  emitRealtimeEvent("doubt:created", { doubt });
  return doubt;
}

export function updateDoubt(id, { status, answer }) {
  const idx = findIndex(id);
  if (idx === -1) return null;
  const doubt = store.doubts[idx];
  if (typeof answer === "string") doubt.answer = answer.trim();
  if (status) doubt.status = status;
  else if (doubt.answer) doubt.status = "RESPONDIDA";
  doubt.updatedAt = new Date().toISOString();
  emitRealtimeEvent("doubt:updated", { doubt });
  return doubt;
}

export function deleteDoubt(id) {
  const idx = findIndex(id);
  if (idx === -1) return false;
  const [removed] = store.doubts.splice(idx, 1);
  emitRealtimeEvent("doubt:deleted", { id: removed.id });
  return true;
}
