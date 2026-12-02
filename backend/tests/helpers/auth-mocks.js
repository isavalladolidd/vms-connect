// Supabase Auth y tabla users simulados. Tokens disponibles:
//   valid-token -> cliente@prueba.mx (rol user)
//   admin-token -> admin@prueba.mx   (rol admin)
import { jest } from "@jest/globals";

const USERS = {
  "valid-token": { id: "u-1", email: "cliente@prueba.mx", role: "user" },
  "admin-token": { id: "u-2", email: "admin@prueba.mx", role: "admin" },
};

export const supabaseClientMock = () => {
  const supabase = {
    auth: {
      getUser: jest.fn(async (token) =>
        USERS[token]
          ? { data: { user: { id: USERS[token].id, email: USERS[token].email } }, error: null }
          : { data: { user: null }, error: { message: "invalid JWT" } }
      ),
    },
  };
  return { default: supabase, createUserClient: jest.fn(), createAuthClient: jest.fn() };
};

export const userServiceMock = () => ({
  default: {
    GetUserByEmail: jest.fn(async (_auth, email) => {
      const u = Object.values(USERS).find((x) => x.email === email);
      return u ? { email: u.email, user_rol: u.role } : undefined;
    }),
  },
});

export const CLIENT = { Authorization: "Bearer valid-token" };
export const ADMIN = { Authorization: "Bearer admin-token" };
