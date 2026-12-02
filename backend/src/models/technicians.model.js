// documentation: docs/backend/models.md
import { fromDbError } from "../utils/errors.js";

export function toTechnician(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    specialty: row.specialty,
    zoneIds: (row.technician_zones || []).map((tz) => tz.zone_id).sort(),
  };
}

export async function list(db) {
  const { data, error } = await db
    .from("technicians")
    .select("*, technician_zones(zone_id)")
    .order("id");
  if (error) throw fromDbError(error, "Technician");
  return data.map(toTechnician);
}
