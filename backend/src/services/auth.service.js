// documentation: docs/backend/services.md
import { createAuthClient, createUserClient } from "../clients/vms_supabase.js";
import userService from "./user.js";
import { findDirectoryUserByEmail } from "./directory.service.js";
import { UnauthorizedError, UpstreamError, ValidationError, HttpError } from "../utils/errors.js";

const UNREACHABLE =
  "Supabase project is unreachable (DNS ENOTFOUND). Check SUPABASE_URL or unpause the project in Supabase Dashboard.";

function isUpstreamNetworkError(error) {
  const msg = String(error?.message || "").toLowerCase();
  return msg.includes("fetch failed") || msg.includes("enotfound") || msg.includes("econnrefused");
}

function assertReachable(error) {
  if (isUpstreamNetworkError(error)) throw new UpstreamError(UNREACHABLE, "SUPABASE_UNREACHABLE");
}

// Rol de la app: tabla users -> directorio local -> metadata de Supabase Auth.
// user_metadata lo puede editar el propio usuario, así que solo se usa para
// MOSTRAR el rol (/auth/me, login), nunca para autorizar (trustMetadata: false).
export async function resolveUserRole(auth, user, { trustMetadata = true } = {}) {
  if (!user?.email) return "user";
  try {
    if (auth?.accessToken) {
      const dbUser = await userService.GetUserByEmail(auth, user.email);
      if (dbUser?.user_rol) return dbUser.user_rol;
    }
  } catch {
    // Si la consulta falla (RLS/red) se usan los respaldos
  }
  const dirUser = findDirectoryUserByEmail(user.email);
  if (dirUser?.user_rol) return dirUser.user_rol;
  if (!trustMetadata) return "user";
  return user.user_metadata?.user_rol || user.user_metadata?.role || "user";
}

export async function login(email, password) {
  const { data, error } = await createAuthClient().auth.signInWithPassword({ email, password });
  if (error) {
    assertReachable(error);
    throw new UnauthorizedError("Invalid credentials");
  }
  if (!data?.session) throw new UnauthorizedError("Invalid credentials");

  const user_rol = await resolveUserRole(
    { user: data.user, accessToken: data.session.access_token },
    data.user
  );
  return {
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_at: data.session.expires_at,
    user: { id: data.user.id, email: data.user.email, user_rol },
  };
}

export async function signup(email, password, name) {
  if (String(password).length < 6) {
    throw new ValidationError("Password must be at least 6 characters");
  }
  const { data, error } = await createAuthClient().auth.signUp({
    email,
    password,
    options: name ? { data: { name } } : undefined,
  });
  if (error || !data?.user) {
    assertReachable(error);
    throw new ValidationError(error?.message || "Could not create account");
  }
  return {
    access_token: data.session?.access_token ?? null,
    refresh_token: data.session?.refresh_token ?? null,
    expires_at: data.session?.expires_at ?? null,
    confirmation_required: !data.session,
    user: { id: data.user.id, email: data.user.email },
  };
}

export async function refresh(refreshToken) {
  const { data, error } = await createAuthClient().auth.refreshSession({ refresh_token: refreshToken });
  if (error || !data.session) throw new UnauthorizedError("Invalid refresh token");
  return {
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_at: data.session.expires_at,
    user: data.user ? { id: data.user.id, email: data.user.email } : undefined,
  };
}

export async function logout(accessToken) {
  const { error } = await createUserClient(accessToken).auth.signOut();
  if (error) throw new HttpError(500, "Failed to revoke session");
  return { ok: true };
}
