// documentation: docs/backend/routes-operations.md
// Agrupa los routers de operación. Cada router solo declara rutas y middlewares;
// la coordinación está en controllers/ y las reglas de negocio en services/.
import express from "express";
import zonesRouter from "./zones.js";
import linksRouter from "./links.js";
import ticketsRouter from "./tickets.js";
import clientsRouter from "./clients.js";
import doubtsRouter from "./doubts.js";
import adminRouter from "./admin.js";

const router = express.Router();

router.use(zonesRouter);
router.use(linksRouter);
router.use(ticketsRouter);
router.use(clientsRouter);
router.use(doubtsRouter);
router.use(adminRouter);

export default router;
