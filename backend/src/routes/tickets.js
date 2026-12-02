// documentation: docs/backend/routes-operations.md
import express from "express";
import { SupabaseJWT } from "../middlewares/auth.js";
import { requireAdminRole } from "../middlewares/roles.js";
import * as tickets from "../controllers/tickets.controller.js";

const router = express.Router();

router.get("/tickets", SupabaseJWT, tickets.list);
router.post("/tickets", SupabaseJWT, tickets.create);
router.get("/tickets/:id", SupabaseJWT, tickets.getById);
router.patch("/tickets/:id", SupabaseJWT, tickets.update);
router.delete("/tickets/:id", SupabaseJWT, requireAdminRole, tickets.remove);
router.patch("/tickets/:id/status", SupabaseJWT, tickets.updateStatus);
router.get("/tickets/:id/evidence", SupabaseJWT, tickets.listEvidence);
router.post("/tickets/:id/evidence", SupabaseJWT, tickets.addEvidence);
router.post("/tickets/:id/rating", SupabaseJWT, tickets.rate);

export default router;
