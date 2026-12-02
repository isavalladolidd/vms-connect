// documentation: docs/backend/routes-operations.md
import express from "express";
import { SupabaseJWT } from "../middlewares/auth.js";
import operationsService from "../services/operations.js";
import userService from "../services/user.js";
import { getNotificationHistory } from "../services/mailer.js";

const router = express.Router();

// Public/Authenticated Infrastructure Overview (Zones, Links, Metrics)
router.get("/zones", (req, res) => {
  res.json({ zones: operationsService.getZones() });
});

router.get("/technicians", SupabaseJWT, (req, res) => {
  res.json({ technicians: operationsService.getTechnicians() });
});

router.get("/links", (req, res) => {
  const { zoneId, status } = req.query;
  res.json({
    links: operationsService.getLinks({ zoneId, status }),
    metrics: operationsService.getOverviewMetrics(),
  });
});

router.patch("/links/:id/status", SupabaseJWT, (req, res) => {
  const { status, latencyMs, throughputMbps } = req.body || {};
  const updated = operationsService.updateLinkStatus(req.params.id, {
    status,
    latencyMs: latencyMs !== undefined ? Number(latencyMs) : undefined,
    throughputMbps: throughputMbps !== undefined ? Number(throughputMbps) : undefined,
  });

  if (!updated) {
    return res.status(404).json({ error: "Link or tower not found" });
  }

  res.json({ link: updated });
});

// Tickets CRUD + Real-time WebSocket + Email Notification lifecycle
router.get("/tickets", SupabaseJWT, (req, res) => {
  const { zoneId, status, linkId, clientEmail } = req.query;
  const tickets = operationsService.getTickets({
    zoneId,
    status,
    linkId,
    clientEmail,
  });
  res.json({
    tickets,
    metrics: operationsService.getOverviewMetrics(),
  });
});

router.get("/tickets/:id", SupabaseJWT, (req, res) => {
  const ticket = operationsService.getTicketById(req.params.id);
  if (!ticket) {
    return res.status(404).json({ error: "Ticket not found" });
  }
  res.json({ ticket });
});

router.post("/tickets", SupabaseJWT, async (req, res) => {
  const { title, description } = req.body || {};
  // Must be non-empty strings: whitespace-only values used to create empty tickets
  // and non-string values crashed createTicket (.trim) with a 500.
  const isFilled = (v) => typeof v === "string" && v.trim().length > 0;
  if (!isFilled(title) || !isFilled(description)) {
    return res.status(400).json({ error: "title and description are required" });
  }

  const result = await operationsService.createTicket(req.body, req.user);
  res.status(201).json(result);
});

router.patch("/tickets/:id/status", SupabaseJWT, async (req, res) => {
  const { status, resolutionNotes, assignedTechId } = req.body || {};
  if (!status && !resolutionNotes && !assignedTechId) {
    return res
      .status(400)
      .json({ error: "status, resolutionNotes, or assignedTechId is required" });
  }

  try {
    const result = await operationsService.updateTicketStatus(
      req.params.id,
      { status, resolutionNotes, assignedTechId },
      req.user
    );
    if (!result) {
      return res.status(404).json({ error: "Ticket not found" });
    }
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/tickets/:id/evidence", SupabaseJWT, (req, res) => {
  const { dataUrl, caption } = req.body || {};
  if (!dataUrl) {
    return res.status(400).json({ error: "dataUrl (photo evidence) is required" });
  }

  const result = operationsService.addTicketEvidence(
    req.params.id,
    { dataUrl, caption },
    req.user
  );
  if (!result) {
    return res.status(404).json({ error: "Ticket not found" });
  }

  res.status(201).json(result);
});

router.post("/tickets/:id/rating", SupabaseJWT, (req, res) => {
  const { score, comment } = req.body || {};
  try {
    const updated = operationsService.rateTicket(
      req.params.id,
      { score, comment },
      req.user
    );
    if (!updated) {
      return res.status(404).json({ error: "Ticket not found" });
    }
    res.json({ ticket: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/notifications", SupabaseJWT, (req, res) => {
  res.json({ notifications: getNotificationHistory() });
});

async function requireAdminRole(req, res, next) {
  let role = null;
  try {
    const caller = await userService.GetUserByEmail(req.auth, req.user.email);
    role = caller?.user_rol || null;
  } catch {
    // Fallback to local users directory if Supabase table query fails
  }

  if (!role) {
    const dirUser = operationsService
      .getUsersDirectory()
      .find((u) => u.email.toLowerCase() === req.user.email.toLowerCase());
    role = dirUser?.user_rol || req.user?.user_metadata?.user_rol || "user";
  }

  if (role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Admin role (user_rol = 'admin') required" });
  }

  req.userRole = role;
  next();
}

// Admin Panel: Clients, Doubts (Consultas), and Users Management
router.get("/clients", SupabaseJWT, requireAdminRole, (req, res) => {
  res.json({
    clients: operationsService.getClients(),
    metrics: operationsService.getOverviewMetrics(),
  });
});

router.post("/clients", SupabaseJWT, requireAdminRole, (req, res) => {
  const { name, email } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }
  const client = operationsService.createClient(req.body);
  res.status(201).json({ client });
});

router.get("/doubts", SupabaseJWT, requireAdminRole, (req, res) => {
  const { status } = req.query;
  res.json({
    doubts: operationsService.getDoubts({ status }),
    metrics: operationsService.getOverviewMetrics(),
  });
});

// Public endpoint so visitors can submit a doubt/inquiry from the website contact form
router.post("/doubts", (req, res) => {
  const { clientName, name, question, details } = req.body || {};
  if (!(clientName || name) || !(question || details)) {
    return res.status(400).json({ error: "clientName and question are required" });
  }
  const doubt = operationsService.createDoubt(req.body);
  res.status(201).json({ doubt });
});

router.patch("/doubts/:id", SupabaseJWT, requireAdminRole, (req, res) => {
  const { status, answer } = req.body || {};
  const updated = operationsService.updateDoubt(req.params.id, { status, answer });
  if (!updated) {
    return res.status(404).json({ error: "Doubt not found" });
  }
  res.json({ doubt: updated });
});

router.delete("/doubts/:id", SupabaseJWT, requireAdminRole, (req, res) => {
  const deleted = operationsService.deleteDoubt(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: "Doubt not found" });
  }
  res.json({ deleted: true, id: req.params.id });
});

router.get("/admin/users", SupabaseJWT, requireAdminRole, async (req, res) => {
  const localUsers = operationsService.getUsersDirectory();
  res.json({ users: localUsers });
});

router.post("/admin/users", SupabaseJWT, requireAdminRole, async (req, res) => {
  const { username, email, number, name, lastname, user_role } = req.body || {};
  if (!email || !name) {
    return res.status(400).json({ error: "name and email are required" });
  }
  const ROLES = ["user", "admin", "employee"];
  const resolvedRole = ROLES.includes(user_role) ? user_role : "user";

  const created = operationsService.createDirectoryUser({
    username: username || email.split("@")[0],
    email,
    number,
    name,
    lastname,
    user_role: resolvedRole,
  });

  if (req.auth?.accessToken) {
    try {
      await userService.CreateUser(
        req.auth,
        created.username,
        created.email,
        created.number,
        created.name,
        created.lastname,
        created.user_rol
      );
    } catch {
      // Handled gracefully
    }
  }

  res.status(201).json({ created: true, user: created });
});

router.delete("/admin/users/:id", SupabaseJWT, requireAdminRole, async (req, res) => {
  const removed = operationsService.deleteDirectoryUser(req.params.id);
  if (!removed) {
    return res.status(404).json({ error: "User not found" });
  }

  if (req.auth?.accessToken) {
    try {
      await userService.DeleteUser(req.auth, req.params.id);
    } catch {
      // Handled gracefully
    }
  }

  res.json({ deleted: true, user: removed });
});

export default router;
