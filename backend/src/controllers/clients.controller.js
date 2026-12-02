// documentation: docs/backend/controllers.md
import * as clientsService from "../services/clients.service.js";
import { getOverviewMetrics } from "../services/metrics.service.js";
import { requireStrings, optionalStrings, pick, dropBlank } from "../utils/validate.js";
import { ValidationError } from "../utils/errors.js";

const FIELDS = ["name", "company", "email", "phone", "zoneId", "servicePlan", "status"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function assertEmail(email) {
  if (email !== undefined && !EMAIL.test(email)) throw new ValidationError("email is not valid");
}

export async function list(req, res) {
  const [clients, metrics] = await Promise.all([
    clientsService.listClients(req.auth),
    getOverviewMetrics(req.auth),
  ]);
  res.json({ clients, metrics });
}

export async function getById(req, res) {
  res.json({ client: await clientsService.getClient(req.auth, req.params.id) });
}

export async function create(req, res) {
  const body = dropBlank(req.body, ["company", "phone", "zoneId", "servicePlan", "status"]);
  requireStrings(body, ["name", "email"], "name and email are required");
  optionalStrings(body, ["company", "phone", "zoneId", "servicePlan", "status"]);
  assertEmail(body.email.trim());
  res.status(201).json({ client: await clientsService.createClient(req.auth, pick(body, FIELDS)) });
}

export async function update(req, res) {
  const body = req.body || {};
  optionalStrings(body, FIELDS);
  assertEmail(body.email?.trim());
  res.json({ client: await clientsService.updateClient(req.auth, req.params.id, pick(body, FIELDS)) });
}

export async function remove(req, res) {
  const deleted = await clientsService.deleteClient(req.auth, req.params.id);
  res.json({ deleted: true, ...deleted });
}
