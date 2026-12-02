// documentation: docs/backend/controllers.md
import userService from "../services/user.js";
import { ForbiddenError, HttpError, ValidationError } from "../utils/errors.js";

const ROLES = ["user", "admin", "employee"];

// Revisión básica en el backend; la protección real es RLS dentro del servicio
async function assertCallerIsAdmin(req) {
  const caller = await userService.GetUserByEmail(req.auth, req.user.email);
  if (caller?.user_rol !== "admin") throw new ForbiddenError();
}

export async function create(req, res) {
  const { username, email, number, name, lastname, user_role } = req.body || {};
  if (!ROLES.includes(user_role)) throw new HttpError(406, "Role not supported");
  await assertCallerIsAdmin(req);
  const created = await userService.CreateUser(req.auth, username, email, number, name, lastname, user_role);
  res.json({ created });
}

export async function list(req, res) {
  const { email, user_id } = req.query;
  if (!email && !user_id) {
    try {
      return res.json({ users: await userService.GetAllUsers(req.auth) });
    } catch {
      throw new HttpError(406, "email or user_id is required");
    }
  }
  const userEmail = email ? await userService.GetUserByEmail(req.auth, email) : undefined;
  const userId = user_id ? await userService.GetUserById(req.auth, user_id) : undefined;
  res.json({ user_by_id: userId, user_by_email: userEmail });
}

export async function remove(req, res) {
  if (!req.params.id) throw new ValidationError("User ID is required");
  await assertCallerIsAdmin(req);
  await userService.DeleteUser(req.auth, req.params.id);
  res.json({ deleted: true, id: req.params.id });
}
