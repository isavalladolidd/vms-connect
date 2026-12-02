// documentation: docs/backend/controllers.md
// Coordinación HTTP de tickets: valida la forma de la entrada (DTO), llama al
// servicio y arma la respuesta. Sin reglas de negocio ni acceso a datos.
import * as ticketsService from "../services/tickets.service.js";
import { getOverviewMetrics } from "../services/metrics.service.js";
import { requireStrings, optionalStrings, parseCoordinates, pick, dropBlank } from "../utils/validate.js";
import { ValidationError } from "../utils/errors.js";

export async function list(req, res) {
  const filters = pick(req.query, ["zoneId", "status", "linkId", "clientEmail"]);
  const [tickets, metrics] = await Promise.all([
    ticketsService.listTickets(req.auth, filters),
    getOverviewMetrics(req.auth),
  ]);
  res.json({ tickets, metrics });
}

export async function getById(req, res) {
  res.json({ ticket: await ticketsService.getTicket(req.auth, req.params.id) });
}

const OPTIONAL_CREATE = ["category", "priority", "zoneId", "linkId", "clientName", "evidenceCaption", "evidenceDataUrl"];

export async function create(req, res) {
  const body = dropBlank(req.body, OPTIONAL_CREATE);
  // title y description deben ser strings con contenido (no solo espacios, no números)
  requireStrings(body, ["title", "description"], "title and description are required");
  optionalStrings(body, OPTIONAL_CREATE);
  const dto = pick(body, [
    "title", "description", "category", "priority", "zoneId", "linkId",
    "clientName", "clientEmail", "evidenceDataUrl", "evidenceCaption",
  ]);
  dto.coordinates = parseCoordinates(body.coordinates);
  const result = await ticketsService.createTicket(req.auth, dto, req.user);
  res.status(201).json(result);
}

export async function update(req, res) {
  const body = req.body || {};
  optionalStrings(body, ["title", "description", "category", "priority", "zoneId"]);
  if (body.linkId !== undefined && body.linkId !== null && typeof body.linkId !== "string") {
    throw new ValidationError("linkId must be a string or null");
  }
  const dto = pick(body, ["title", "description", "category", "priority", "zoneId", "linkId"]);
  const coordinates = parseCoordinates(body.coordinates);
  if (coordinates) dto.coordinates = coordinates;
  res.json({ ticket: await ticketsService.updateTicket(req.auth, req.params.id, dto, req.user) });
}

export async function updateStatus(req, res) {
  const { status, resolutionNotes, assignedTechId } = req.body || {};
  if (!status && !resolutionNotes && !assignedTechId) {
    throw new ValidationError("status, resolutionNotes, or assignedTechId is required");
  }
  optionalStrings(req.body, ["status", "assignedTechId"]);
  if (resolutionNotes !== undefined && typeof resolutionNotes !== "string") {
    throw new ValidationError("resolutionNotes must be a string");
  }
  const result = await ticketsService.updateTicketStatus(
    req.auth,
    req.params.id,
    { status, resolutionNotes, assignedTechId },
    req.user
  );
  res.json(result);
}

export async function remove(req, res) {
  const deleted = await ticketsService.deleteTicket(req.auth, req.params.id);
  res.json({ deleted: true, ...deleted });
}

export async function addEvidence(req, res) {
  const { dataUrl, caption } = req.body || {};
  if (!dataUrl) throw new ValidationError("dataUrl (photo evidence) is required");
  if (caption !== undefined && typeof caption !== "string") {
    throw new ValidationError("caption must be a string");
  }
  const result = await ticketsService.addTicketEvidence(req.auth, req.params.id, { dataUrl, caption }, req.user);
  res.status(201).json(result);
}

export async function listEvidence(req, res) {
  res.json({ evidence: await ticketsService.listTicketEvidence(req.auth, req.params.id) });
}

export async function rate(req, res) {
  const { score, comment } = req.body || {};
  if (comment !== undefined && typeof comment !== "string") {
    throw new ValidationError("comment must be a string");
  }
  res.json({ ticket: await ticketsService.rateTicket(req.auth, req.params.id, { score, comment }, req.user) });
}
