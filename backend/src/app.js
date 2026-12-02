// documentation: docs/backend/app-and-server.md
import "dotenv/config";
import http from "node:http";
import { PORT, CORS_ORIGIN } from "./config/config.js";
import express from 'express';
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./config/swagger.js";
import userRouter from "./routes/users.js";
import authRouter from "./routes/auth.js";
import operationsRouter from "./routes/operations.js";
import { initSocketServer } from "./sockets/realtime.js";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler.js";

const app = express();
const httpServer = http.createServer(app);

initSocketServer(httpServer, CORS_ORIGIN);

app.use((req, res, next) => {
    const allowedOrigins = CORS_ORIGIN.split(",").map((o) => o.trim());
    const origin = req.headers.origin;
    if (CORS_ORIGIN === "*" || (origin && allowedOrigins.includes(origin))) {
        res.setHeader("Access-Control-Allow-Origin", CORS_ORIGIN === "*" ? "*" : origin);
    }
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Client-Key");
    if (req.method === "OPTIONS") {
        return res.status(204).end();
    }
    next();
});

app.use(express.json({ limit: "8mb" })); // 5 MB image in base64 is ~6.7 MB
app.get("/api-docs.json", (req, res) => res.json(swaggerDocument));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use("/auth", authRouter);
app.use(userRouter);
app.use(operationsRouter);
app.use(notFoundHandler);
app.use(errorHandler);

// In tests (NODE_ENV=test) the app is imported by Supertest without opening a port
if (process.env.NODE_ENV !== "test") {
    httpServer.listen(PORT, ()=>{
        console.log(`Running locally on http://localhost:${PORT} (Swagger: http://localhost:${PORT}/api-docs)`)
    })
}

export { app, httpServer };
export default app;


