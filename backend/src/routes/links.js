// documentation: docs/backend/routes-operations.md
import express from "express";
import { SupabaseJWT, OptionalSupabaseJWT } from "../middlewares/auth.js";
import { requireAdminRole } from "../middlewares/roles.js";
import * as links from "../controllers/links.controller.js";

const router = express.Router();

router.get("/links", OptionalSupabaseJWT, links.list);
router.post("/links", SupabaseJWT, requireAdminRole, links.create);
router.get("/links/:id", OptionalSupabaseJWT, links.getById);
router.patch("/links/:id", SupabaseJWT, requireAdminRole, links.update);
router.delete("/links/:id", SupabaseJWT, requireAdminRole, links.remove);
router.patch("/links/:id/status", SupabaseJWT, links.updateStatus);

export default router;
