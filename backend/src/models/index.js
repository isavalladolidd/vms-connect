// documentation: docs/backend/models.md
// Punto único de acceso a datos. Las pruebas reemplazan este módulo por una
// implementación en memoria (tests/helpers/memory-models.js).
export { dbFor } from "./db.js";
export * as zonesModel from "./zones.model.js";
export * as techniciansModel from "./technicians.model.js";
export * as linksModel from "./links.model.js";
export * as clientsModel from "./clients.model.js";
export * as ticketsModel from "./tickets.model.js";
export * as evidenceModel from "./evidence.model.js";
