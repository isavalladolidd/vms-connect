// documentation: docs/backend/controllers.md
import * as linksService from "../services/links.service.js";
import { getOverviewMetrics } from "../services/metrics.service.js";
import { requireStrings, optionalStrings, optionalNumber, parseCoordinates, pick, dropBlank } from "../utils/validate.js";

function telemetry(body) {
  const out = {};
  const latencyMs = optionalNumber(body.latencyMs, "latencyMs");
  const throughputMbps = optionalNumber(body.throughputMbps, "throughputMbps");
  if (latencyMs !== undefined) out.latencyMs = latencyMs;
  if (throughputMbps !== undefined) out.throughputMbps = throughputMbps;
  return out;
}

export async function list(req, res) {
  const filters = pick(req.query, ["zoneId", "status"]);
  const [links, metrics] = await Promise.all([
    linksService.listLinks(req.auth, filters),
    getOverviewMetrics(req.auth),
  ]);
  res.json({ links, metrics });
}

export async function getById(req, res) {
  res.json({ link: await linksService.getLink(req.auth, req.params.id) });
}

export async function create(req, res) {
  const body = dropBlank(req.body, ["status", "frequencyGhz"]);
  requireStrings(body, ["code", "name", "type", "zoneId"], "code, name, type and zoneId are required");
  optionalStrings(body, ["status", "frequencyGhz"]);
  const dto = {
    ...pick(body, ["code", "name", "type", "zoneId", "status", "frequencyGhz", "clientId"]),
    ...telemetry(body),
    coordinates: parseCoordinates(body.coordinates, "coordinates", { required: true }),
  };
  res.status(201).json({ link: await linksService.createLink(req.auth, dto) });
}

export async function update(req, res) {
  const body = req.body || {};
  optionalStrings(body, ["name", "type", "zoneId", "status", "frequencyGhz"]);
  const dto = { ...pick(body, ["name", "type", "zoneId", "status", "frequencyGhz", "clientId"]), ...telemetry(body) };
  const coordinates = parseCoordinates(body.coordinates);
  if (coordinates) dto.coordinates = coordinates;
  res.json({ link: await linksService.updateLink(req.auth, req.params.id, dto) });
}

export async function updateStatus(req, res) {
  const body = req.body || {};
  optionalStrings(body, ["status"]);
  const dto = { status: body.status, ...telemetry(body) };
  res.json({ link: await linksService.updateLinkStatus(req.auth, req.params.id, dto) });
}

export async function remove(req, res) {
  const deleted = await linksService.deleteLink(req.auth, req.params.id);
  res.json({ deleted: true, ...deleted });
}
