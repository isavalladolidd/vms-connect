// documentation: docs/backend/controllers.md
import * as doubtsService from "../services/doubts.service.js";
import { getOverviewMetrics } from "../services/metrics.service.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";

export async function list(req, res) {
  res.json({
    doubts: doubtsService.getDoubts({ status: req.query.status }),
    metrics: await getOverviewMetrics(req.auth),
  });
}

export async function create(req, res) {
  const { clientName, name, question, details } = req.body || {};
  if (!(clientName || name) || !(question || details)) {
    throw new ValidationError("clientName and question are required");
  }
  res.status(201).json({ doubt: doubtsService.createDoubt(req.body) });
}

export async function update(req, res) {
  const { status, answer } = req.body || {};
  const doubt = doubtsService.updateDoubt(req.params.id, { status, answer });
  if (!doubt) throw new NotFoundError("Doubt not found");
  res.json({ doubt });
}

export async function remove(req, res) {
  if (!doubtsService.deleteDoubt(req.params.id)) throw new NotFoundError("Doubt not found");
  res.json({ deleted: true, id: req.params.id });
}
