// documentation: docs/backend/routes-operations.md
import { Server } from "socket.io";
import supabase from "../clients/vms_supabase.js";

let ioInstance = null;

export function initSocketServer(httpServer, corsOrigin = "*") {
  const allowedOrigins = corsOrigin === "*"
    ? "*"
    : corsOrigin.split(",").map((o) => o.trim());

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST", "PATCH"],
    },
  });

  io.use(async (socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, "");

    if (!token) {
      socket.user = { role: "guest" };
      return next();
    }

    try {
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data?.user) {
        socket.user = { role: "guest" };
        return next();
      }
      socket.user = {
        id: data.user.id,
        email: data.user.email,
        role: data.user.user_metadata?.role || "user",
      };
      return next();
    } catch {
      socket.user = { role: "guest" };
      return next();
    }
  });

  io.on("connection", (socket) => {
    socket.emit("connection:ready", {
      socketId: socket.id,
      user: socket.user,
      timestamp: new Date().toISOString(),
    });

    socket.on("subscribe:zone", (zoneId) => {
      if (zoneId) {
        socket.join(`zone:${zoneId}`);
      }
    });
  });

  ioInstance = io;
  return io;
}

export function emitRealtimeEvent(eventName, payload) {
  if (!ioInstance) return;
  ioInstance.emit(eventName, {
    ...payload,
    emittedAt: new Date().toISOString(),
  });
}

export function getIO() {
  return ioInstance;
}
