// documentation: docs/backend/models.md
import { fromDbError } from "../utils/errors.js";

export function toZone(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    region: row.region,
    center: { lat: row.center_lat, lng: row.center_lng },
    radiusKm: row.radius_km === null ? null : Number(row.radius_km),
    description: row.description,
  };
}

export async function list(db) {
  const { data, error } = await db.from("zones").select("*").order("id");
  if (error) throw fromDbError(error, "Zone");
  return data.map(toZone);
}

export async function findById(db, id) {
  const { data, error } = await db.from("zones").select("*").eq("id", id).maybeSingle();
  if (error) throw fromDbError(error, "Zone");
  return data ? toZone(data) : null;
}
