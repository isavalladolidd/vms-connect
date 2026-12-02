// documentation: docs/backend/services.md
// Regla de negocio de la propuesta (sección 8): asignar técnico por zona de
// cobertura con balanceo simple por carga de tickets abiertos.
// Función pura: recibe los técnicos y la carga, no consulta la base.

export function pickTechnician(technicians, zoneId, loadByTech = new Map()) {
  const candidates = technicians.filter((t) => t.zoneIds.includes(zoneId));
  const pool = candidates.length > 0 ? candidates : technicians;
  if (pool.length === 0) return null;
  const load = (t) => loadByTech.get(t.id) || 0;
  // En empate gana el primero de la lista (orden estable por id)
  return pool.reduce((best, t) => (load(t) < load(best) ? t : best));
}
