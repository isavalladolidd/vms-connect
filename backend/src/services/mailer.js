// documentation: docs/backend/routes-operations.md
import nodemailer from "nodemailer";

const notificationHistory = [];

function createTransporter() {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  // Safe JSON stream transport for dev/testing when no external SMTP server is configured
  return nodemailer.createTransport({
    jsonTransport: true,
  });
}

const transporter = createTransporter();

export async function sendTicketLifecycleEmail({
  to,
  event,
  ticket,
  technician,
}) {
  const subjectMap = {
    CREADO: `[VMS Connect] Ticket #${ticket.code} registrado (${ticket.status})`,
    ASIGNADO: `[VMS Connect] Técnico asignado al Ticket #${ticket.code}`,
    "EN PROCESO": `[VMS Connect] Ticket #${ticket.code} en atención técnica`,
    RESUELTO: `[VMS Connect] Ticket #${ticket.code} resuelto — Confirma y califica`,
    CANCELADO: `[VMS Connect] Ticket #${ticket.code} cancelado`,
  };

  const subject =
    subjectMap[event] || `[VMS Connect] Actualización de Ticket #${ticket.code}`;

  const text = [
    `Hola ${ticket.clientName || to},`,
    "",
    `Tu reporte de servicio en V Microsistemas (${ticket.code}) registró un evento: ${event}.`,
    `• Título: ${ticket.title}`,
    `• Tipo: ${ticket.category}`,
    `• Estado actual: ${ticket.status}`,
    `• Zona de cobertura: ${ticket.zoneName || ticket.zoneId}`,
    `• Enlace / Torre asociada: ${ticket.linkName || ticket.linkId || "General"}`,
    `• Técnico asignado: ${technician?.name || ticket.assignedTechName || "Por asignar"}`,
    ticket.resolutionNotes ? `• Notas técnicas: ${ticket.resolutionNotes}` : null,
    "",
    "Puedes consultar el mapa de enlaces y seguimiento en tiempo real desde tu Portal VMS Connect.",
    "— Equipo de Ingeniería V Microsistemas",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const mailOptions = {
    from: process.env.SMTP_FROM || '"VMS Connect NOC" <noc@vmicrosistemas.mx>',
    to: to || "cliente@vmicrosistemas.mx",
    subject,
    text,
  };

  let deliveryMode = process.env.SMTP_HOST ? "smtp" : "sandbox-simulated";
  let messageId = `sim-${Date.now()}`;

  try {
    const info = await transporter.sendMail(mailOptions);
    if (info?.messageId) {
      messageId = info.messageId;
    }
  } catch (err) {
    deliveryMode = "fallback-log";
    console.warn("Mail transport warning (logged in sandbox):", err.message);
  }

  const record = {
    id: `MAIL-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`,
    messageId,
    to: mailOptions.to,
    subject,
    event,
    ticketId: ticket.id,
    ticketCode: ticket.code,
    deliveryMode,
    sentAt: new Date().toISOString(),
    previewText: text,
  };

  notificationHistory.unshift(record);
  if (notificationHistory.length > 50) {
    notificationHistory.pop();
  }

  return record;
}

export function getNotificationHistory() {
  return notificationHistory;
}
