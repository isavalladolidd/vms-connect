// documentation: docs/backend/controllers.md
import * as authService from "../services/auth.service.js";
import { ValidationError } from "../utils/errors.js";

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) throw new ValidationError("Email and password are required");
  res.json(await authService.login(email, password));
}

export async function signup(req, res) {
  const { email, password, name } = req.body || {};
  if (!email || !password) throw new ValidationError("Email and password are required");
  res.status(201).json(await authService.signup(email, password, name));
}

export async function refresh(req, res) {
  const refreshToken = req.body?.refresh_token;
  if (!refreshToken) throw new ValidationError("refresh_token is required");
  res.json(await authService.refresh(refreshToken));
}

export async function logout(req, res) {
  res.json(await authService.logout(req.auth.accessToken));
}

export async function me(req, res) {
  const user_rol = await authService.resolveUserRole(req.auth, req.user);
  res.json({ id: req.user.id, email: req.user.email, user_rol });
}
