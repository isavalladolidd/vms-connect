// documentation: docs/backend/routes-operations.md
import express from "express";
import { SupabaseJWT } from "../middlewares/auth.js";
import { requireAdminRole } from "../middlewares/roles.js";
import * as clients from "../controllers/clients.controller.js";

const router = express.Router();

router.use("/clients", SupabaseJWT, requireAdminRole);
router.get("/clients", clients.list);
router.post("/clients", clients.create);
router.get("/clients/:id", clients.getById);
router.patch("/clients/:id", clients.update);
router.delete("/clients/:id", clients.remove);

export default router;
