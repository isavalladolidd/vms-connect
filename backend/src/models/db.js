// documentation: docs/backend/models.md
import supabase, { createUserClient } from "../clients/vms_supabase.js";

// Con sesión se consulta como el usuario (RLS aplica como "authenticated");
// sin sesión se usa el cliente base (rol "anon"), que solo puede leer el
// catálogo público de infraestructura.
export function dbFor(auth) {
  return auth?.accessToken ? createUserClient(auth.accessToken) : supabase;
}
