// documentation: docs/backend/services.md
// Directorio local de usuarios del panel admin. TODAVÍA en memoria; la tabla
// real de usuarios es "users" en Supabase (services/user.js).
import store from "../models/memory.model.js";
import { emitRealtimeEvent } from "../sockets/realtime.js";
import * as clientsService from "./clients.service.js";
import { ConflictError } from "../utils/errors.js";

export function getUsersDirectory() {
  return store.usersDirectory;
}

export function findDirectoryUserByEmail(email) {
  const wanted = String(email || "").toLowerCase();
  return store.usersDirectory.find((u) => u.email.toLowerCase() === wanted) || null;
}

export async function createDirectoryUser(auth, { username, email, number, name, lastname, user_role }) {
  const seq = store.userSeq++;
  const user = {
    id: `usr-0${seq}`,
    username: (username || email.split("@")[0]).trim(),
    email: email.trim(),
    number: (number || "9540000000").trim(),
    name: (name || "Usuario").trim(),
    lastname: (lastname || "").trim(),
    user_rol: user_role || "user",
    createdAt: new Date().toISOString(),
  };
  store.usersDirectory.unshift(user);

  // Un usuario con rol "user" es un cliente: se registra también en la tabla clients
  if (user.user_rol === "user") {
    try {
      await clientsService.createClient(auth, {
        name: `${user.name} ${user.lastname}`.trim(),
        company: user.username,
        email: user.email,
        phone: user.number,
        servicePlan: "Cuenta registrada por administrador",
      });
    } catch (err) {
      if (!(err instanceof ConflictError)) throw err; // ya existía como cliente
    }
  }

  emitRealtimeEvent("user:created", { user });
  return user;
}

export function deleteDirectoryUser(idOrEmail) {
  const idx = store.usersDirectory.findIndex(
    (u) => u.id === idOrEmail || u.email === idOrEmail || u.username === idOrEmail
  );
  if (idx === -1) return null;
  const [removed] = store.usersDirectory.splice(idx, 1);
  emitRealtimeEvent("user:deleted", { id: removed.id, email: removed.email });
  return removed;
}
