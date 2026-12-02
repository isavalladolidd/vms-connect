// documentation: docs/backend/services.md
import { dbFor, ticketsModel, linksModel, zonesModel, clientsModel } from "../models/index.js";
import { getNotificationHistory } from "./mailer.js";
import { getDoubts } from "./doubts.service.js";
import { getUsersDirectory } from "./directory.service.js";

export async function getOverviewMetrics(auth) {
  const db = dbFor(auth);
  const [tickets, links, zones, clients] = await Promise.all([
    ticketsModel.list(db),
    linksModel.list(db),
    zonesModel.list(db),
    clientsModel.list(db),
  ]);
  const doubts = getDoubts();
  const rated = tickets.filter((t) => t.rating?.score);
  const avgRating =
    rated.length > 0
      ? Number((rated.reduce((acc, t) => acc + t.rating.score, 0) / rated.length).toFixed(2))
      : 5.0;

  return {
    totalTickets: tickets.length,
    openTickets: tickets.filter((t) => t.status === "CREADO" || t.status === "EN PROCESO").length,
    resolvedTickets: tickets.filter((t) => t.status === "RESUELTO").length,
    totalLinks: links.length,
    operationalLinks: links.filter((l) => l.status === "OPERATIVO").length,
    totalZones: zones.length,
    avgRating,
    notificationsSent: getNotificationHistory().length,
    totalClients: clients.length,
    totalDoubts: doubts.length,
    pendingDoubts: doubts.filter((d) => d.status === "PENDIENTE").length,
    totalUsers: getUsersDirectory().length,
  };
}
