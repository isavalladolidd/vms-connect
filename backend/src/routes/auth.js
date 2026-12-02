// documentation: docs/backend/routes-auth.md
import express from "express";
import { BearerTokenGlobal, SupabaseJWT } from "../middlewares/auth.js";
import * as auth from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/login", BearerTokenGlobal, auth.login);
router.post("/signup", BearerTokenGlobal, auth.signup);
router.post("/refresh", BearerTokenGlobal, auth.refresh);
router.post("/logout", SupabaseJWT, auth.logout);
router.get("/me", SupabaseJWT, auth.me);

export default router;
