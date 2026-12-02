// documentation: docs/backend/routes-operations.md
import express from "express";
import { SupabaseJWT } from "../middlewares/auth.js";
import { requireAdminRole } from "../middlewares/roles.js";
import * as admin from "../controllers/admin.controller.js";

const router = express.Router();

router.get("/admin/users", SupabaseJWT, requireAdminRole, admin.listUsers);
router.post("/admin/users", SupabaseJWT, requireAdminRole, admin.createUser);
router.delete("/admin/users/:id", SupabaseJWT, requireAdminRole, admin.deleteUser);
router.get("/notifications", SupabaseJWT, admin.listNotifications);

export default router;
