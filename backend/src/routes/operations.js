// documentation: docs/backend/routes-operations.md
import express from "express";
import { SupabaseJWT } from "../middlewares/auth.js";
import operationsService from "../services/operations.js";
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
  if (!title || !description) {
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

export default router;
