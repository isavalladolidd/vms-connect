// documentation: docs/backend/routes-operations.md
import express from "express";
import { SupabaseJWT } from "../middlewares/auth.js";
import { requireAdminRole } from "../middlewares/roles.js";
import * as doubts from "../controllers/doubts.controller.js";

const router = express.Router();

// Público: el formulario de contacto del sitio crea dudas sin sesión
router.post("/doubts", doubts.create);
router.get("/doubts", SupabaseJWT, requireAdminRole, doubts.list);
router.patch("/doubts/:id", SupabaseJWT, requireAdminRole, doubts.update);
router.delete("/doubts/:id", SupabaseJWT, requireAdminRole, doubts.remove);

export default router;
