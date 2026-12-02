// documentation: docs/backend/routes-users.md
import express from "express";
import { SupabaseJWT } from "../middlewares/auth.js";
import * as users from "../controllers/users.controller.js";

const router = express.Router();

router.post("/users", SupabaseJWT, users.create);
router.get("/users", SupabaseJWT, users.list);
router.delete("/users/:id", SupabaseJWT, users.remove);

export default router;
