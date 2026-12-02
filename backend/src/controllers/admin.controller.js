// documentation: docs/backend/controllers.md
import * as directoryService from "../services/directory.service.js";
import userService from "../services/user.js";
import { getNotificationHistory } from "../services/mailer.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";

const ROLES = ["user", "admin", "employee"];

export async function listUsers(req, res) {
  res.json({ users: directoryService.getUsersDirectory() });
}

export async function createUser(req, res) {
  const { username, email, number, name, lastname, user_role } = req.body || {};
  if (!email || !name) throw new ValidationError("name and email are required");

  const user = await directoryService.createDirectoryUser(req.auth, {
    username: username || email.split("@")[0],
    email,
    number,
    name,
    lastname,
    user_role: ROLES.includes(user_role) ? user_role : "user",
  });

  // También se intenta registrar en la tabla users de Supabase
  try {
    await userService.CreateUser(
      req.auth, user.username, user.email, user.number, user.name, user.lastname, user.user_rol
    );
  } catch {
    // El directorio local sigue funcionando aunque RLS rechace el insert
  }
  res.status(201).json({ created: true, user });
}

export async function deleteUser(req, res) {
  const removed = directoryService.deleteDirectoryUser(req.params.id);
  if (!removed) throw new NotFoundError("User not found");
  try {
    await userService.DeleteUser(req.auth, req.params.id);
  } catch {
    // Igual que en createUser
  }
  res.json({ deleted: true, user: removed });
}

export async function listNotifications(req, res) {
  res.json({ notifications: getNotificationHistory() });
}
