// documentation: docs/backend/routes-operations.md
import express from "express";
import { SupabaseJWT, OptionalSupabaseJWT } from "../middlewares/auth.js";
import * as zones from "../controllers/zones.controller.js";

const router = express.Router();

router.get("/zones", OptionalSupabaseJWT, zones.list);
router.get("/technicians", SupabaseJWT, zones.listTechnicians);

export default router;
