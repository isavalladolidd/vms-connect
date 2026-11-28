// documentation: docs/backend/app-and-server.md
import "dotenv/config";
import { PORT, CORS_ORIGIN } from "./config/config.js";
import express from 'express';
import userRouter from "./routes/users.js";
import authRouter from "./routes/auth.js";

const app = express();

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

app.use(express.json());
app.use("/auth", authRouter)
app.use(userRouter)

app.listen(PORT, ()=>{
    console.log(`Running locally on http://localhost:${PORT}`)
})

export default app;

