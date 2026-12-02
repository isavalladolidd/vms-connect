// documentation: docs/backend/controllers.md
import * as zonesService from "../services/zones.service.js";

export async function list(req, res) {
  res.json({ zones: await zonesService.listZones(req.auth) });
}

export async function listTechnicians(req, res) {
  res.json({ technicians: await zonesService.listTechnicians(req.auth) });
}
