// documentation: docs/backend/services-operations.md
import { emitRealtimeEvent } from "../sockets/realtime.js";
import { sendTicketLifecycleEmail, getNotificationHistory } from "./mailer.js";

// Synthetic representative data for V Microsistemas (Oaxaca rural & urban microwave links, towers, and coverage zones)
// Flagged as synthetic demonstration data per propuesta-proyecto-vms.md Section 9.
const initialZones = [
  {
    id: "zone-costa",
    code: "ZN-OAX-COSTA",
    name: "Costa Oaxaqueña (Puerto Escondido · Huatulco)",
    region: "Costa, Oaxaca",
    center: { lat: 15.8719, lng: -97.0767 },
    radiusKm: 45,
    description: "Cobertura de enlaces troncales de microondas, hoteles, comercios y localidades rurales costeras.",
  },
  {
    id: "zone-valles",
    code: "ZN-OAX-VALLES",
    name: "Valles Centrales (Oaxaca de Juárez · Tlacolula)",
    region: "Valles Centrales, Oaxaca",
    center: { lat: 17.0732, lng: -96.7266 },
    radiusKm: 38,
    description: "Nodos corporativos, dependencias gubernamentales, servidores Linux/BSD y cuartos de datos.",
  },
  {
    id: "zone-sierra",
    code: "ZN-OAX-SIERRA",
    name: "Sierra Sur y Mixteca Rural (Miahuatlán · Juxtlahuaca)",
    region: "Sierra Sur / Mixteca, Oaxaca",
    center: { lat: 16.3275, lng: -96.5956 },
    radiusKm: 55,
    description: "Enlaces inalámbricos de largo alcance punto a multipunto para comunidades rurales.",
  },
];

const initialTechnicians = [
  {
    id: "tech-01",
    name: "Ing. Federico Villadolid",
    email: "federico.noc@vmicrosistemas.mx",
    role: "employee",
    specialty: "Microondas PtP/PtMP, Ruteo BGP y Servidores FreeBSD/Linux",
    zoneIds: ["zone-costa", "zone-valles"],
  },
  {
    id: "tech-02",
    name: "Ing. Diego Gálvez",
    email: "diego.redes@vmicrosistemas.mx",
    role: "employee",
    specialty: "Fibra Óptica, Racks, Switches L3 y Seguridad",
    zoneIds: ["zone-valles"],
  },
  {
    id: "tech-03",
    name: "Ing. Isabel Valladolid",
    email: "isabel.telecom@vmicrosistemas.mx",
    role: "employee",
    specialty: "Torres Rurales, Enlaces Inalámbricos y Telemetría Python",
    zoneIds: ["zone-sierra", "zone-costa"],
  },
];

const initialLinks = [
  {
    id: "link-rmo-01",
    code: "TORRE-PE-NORTE",
    name: "Torre Cerro Vigía · Puerto Escondido",
    type: "TORRE_MICROONDAS",
    zoneId: "zone-costa",
    coordinates: { lat: 15.8845, lng: -97.0682 },
    status: "OPERATIVO",
    frequencyGhz: "5.8 GHz PtP",
    throughputMbps: 480,
    latencyMs: 4.2,
    clientName: "RMO Comunicaciones / Troncal Costa",
    updatedAt: "2026-11-28T12:00:00.000Z",
  },
  {
    id: "link-rmo-02",
    code: "ENLACE-MAZUNTE-RURAL",
    name: "Repetidor Rural Santa María Tonameca",
    type: "NODO_RURAL",
    zoneId: "zone-costa",
    coordinates: { lat: 15.7458, lng: -96.5541 },
    status: "DEGRADADO",
    frequencyGhz: "5.4 GHz PtMP",
    throughputMbps: 145,
    latencyMs: 18.7,
    clientName: "Red Comunitaria Tonameca / DVT",
    updatedAt: "2026-11-28T13:15:00.000Z",
  },
  {
    id: "link-oax-01",
    code: "NODO-GOB-CENTRO",
    name: "Dorsal Fibra y Microondas Ciudad Administrativa",
    type: "FIBRA_SWITCH_L3",
    zoneId: "zone-valles",
    coordinates: { lat: 17.0588, lng: -96.6254 },
    status: "OPERATIVO",
    frequencyGhz: "10G SFP+ / Respaldo 11 GHz",
    throughputMbps: 950,
    latencyMs: 1.8,
    clientName: "Gobierno de Oaxaca",
    updatedAt: "2026-11-28T11:30:00.000Z",
  },
  {
    id: "link-oax-02",
    code: "RACK-PEMEX-SALINA",
    name: "Cuarto de Telecomunicaciones y Firewall Perimetral",
    type: "RACK_SERVIDOR",
    zoneId: "zone-valles",
    coordinates: { lat: 17.0812, lng: -96.7435 },
    status: "OPERATIVO",
    frequencyGhz: "LAN Cat6A + Firewall OpenBSD",
    throughputMbps: 990,
    latencyMs: 1.1,
    clientName: "PEMEX / Nodo Operativo",
    updatedAt: "2026-11-28T10:45:00.000Z",
  },
  {
    id: "link-sierra-01",
    code: "TORRE-SIERRA-SUR",
    name: "Torre Enlace Largo Alcance Miahuatlán",
    type: "TORRE_MICROONDAS",
    zoneId: "zone-sierra",
    coordinates: { lat: 16.3312, lng: -96.5918 },
    status: "MANTENIMIENTO",
    frequencyGhz: "5.8 GHz Mimo 4x4",
    throughputMbps: 210,
    latencyMs: 11.4,
    clientName: "VIGS / Enlace Regional Sierra",
    updatedAt: "2026-11-28T13:40:00.000Z",
  },
];

const initialTickets = [
  {
    id: "tkt-1001",
    code: "VMS-1001",
    title: "Intermitencia por lluvia intensa en enlace rural Tonameca",
    description:
      "Se observa pérdida de paquetes del 12% y aumento de latencia en el sector sur del repetidor tras tormenta tropical.",
    category: "ENLACE_MICROONDAS",
    priority: "ALTA",
    status: "EN PROCESO",
    zoneId: "zone-costa",
    zoneName: "Costa Oaxaqueña (Puerto Escondido · Huatulco)",
    linkId: "link-rmo-02",
    linkName: "Repetidor Rural Santa María Tonameca",
    clientEmail: "alicia.diaz@dvt.mx",
    clientName: "Alicia Díaz (DVT)",
    assignedTechId: "tech-01",
    assignedTechName: "Ing. Federico Villadolid",
    assignedTechEmail: "federico.noc@vmicrosistemas.mx",
    coordinates: { lat: 15.7458, lng: -96.5541 },
    evidence: [
      {
        id: "ev-01",
        caption: "Alineación de antena sectorial en Torre Tonameca y lectura SNR",
        uploadedAt: "2026-11-28T12:40:00.000Z",
        dataUrl:
          "data:image/svg+xml;utf8," +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="260" viewBox="0 0 480 260"><rect width="480" height="260" fill="#0b111e"/><g stroke="#1e293b" stroke-width="1"><line x1="0" y1="65" x2="480" y2="65"/><line x1="0" y1="130" x2="480" y2="130"/><line x1="0" y1="195" x2="480" y2="195"/></g><polyline fill="none" stroke="#f59e0b" stroke-width="3" points="20,180 80,150 140,165 200,95 260,110 320,80 380,120 450,70"/><text x="24" y="36" fill="#e2e8f0" font-family="monospace" font-size="13">EVIDENCIA RF // SNR -62 dBm · ENLACE TONAMECA</text><text x="24" y="236" fill="#14b8a6" font-family="monospace" font-size="11">CAPTURA DE TELEMETRÍA ADJUNTA AL TICKET VMS-1001</text></svg>`
          ),
      },
    ],
    rating: null,
    history: [
      {
        status: "CREADO",
        note: "Reporte registrado por cliente con captura de telemetría RF.",
        at: "2026-11-28T12:30:00.000Z",
        by: "alicia.diaz@dvt.mx",
      },
      {
        status: "EN PROCESO",
        note: "Asignado automáticamente por zona Costa a Ing. Federico Villadolid. Ajuste de modulación en curso.",
        at: "2026-11-28T12:50:00.000Z",
        by: "federico.noc@vmicrosistemas.mx",
      },
    ],
    resolutionNotes: "Ajustando potencia de transmisión y canal libre de interferencia DFS.",
    createdAt: "2026-11-28T12:30:00.000Z",
    updatedAt: "2026-11-28T12:50:00.000Z",
  },
  {
    id: "tkt-1002",
    code: "VMS-1002",
    title: "Actualización de reglas PF en firewall OpenBSD y peinado de rack",
    description:
      "Solicitud para habilitar túnel VPN WireGuard entre sucursal Oaxaca y centro de datos, más certificación de 8 nodos Cat6A.",
    category: "SERVIDORES_LINUX_BSD",
    priority: "MEDIA",
    status: "RESUELTO",
    zoneId: "zone-valles",
    zoneName: "Valles Centrales (Oaxaca de Juárez · Tlacolula)",
    linkId: "link-oax-02",
    linkName: "Cuarto de Telecomunicaciones y Firewall Perimetral",
    clientEmail: "jesus.perez@pemex.gob.mx",
    clientName: "Jesús Pérez",
    assignedTechId: "tech-02",
    assignedTechName: "Ing. Diego Gálvez",
    assignedTechEmail: "diego.redes@vmicrosistemas.mx",
    coordinates: { lat: 17.0812, lng: -96.7435 },
    evidence: [],
    rating: {
      score: 5,
      comment: "Excelente respuesta, el túnel quedó estable y el rack impecable.",
      ratedAt: "2026-11-28T13:20:00.000Z",
    },
    history: [
      {
        status: "CREADO",
        note: "Ticket creado desde portal de clientes.",
        at: "2026-11-27T15:00:00.000Z",
        by: "jesus.perez@pemex.gob.mx",
      },
      {
        status: "EN PROCESO",
        note: "Configurando reglas pf.conf y validando rutas BGP.",
        at: "2026-11-27T16:10:00.000Z",
        by: "diego.redes@vmicrosistemas.mx",
      },
      {
        status: "RESUELTO",
        note: "Túnel operativo con latencia de 1.1 ms y memoria técnica entregada.",
        at: "2026-11-28T11:00:00.000Z",
        by: "diego.redes@vmicrosistemas.mx",
      },
    ],
    resolutionNotes: "Túnel WireGuard activo y nodos certificados conforme a TIA/EIA-568.",
    createdAt: "2026-11-27T15:00:00.000Z",
    updatedAt: "2026-11-28T13:20:00.000Z",
  },
];

const initialClients = [
  {
    id: "cli-01",
    code: "CL-001",
    name: "Alicia Díaz",
    company: "DVT Telecomunicaciones",
    email: "alicia.diaz@dvt.mx",
    phone: "+52 954 118 2400",
    zoneId: "zone-costa",
    zoneName: "Costa Oaxaqueña (Puerto Escondido · Huatulco)",
    servicePlan: "Enlace Inalámbrico PtMP + Soporte NOC",
    status: "ACTIVO",
    linkIds: ["link-rmo-02"],
    createdAt: "2025-04-12T10:00:00.000Z",
  },
  {
    id: "cli-02",
    code: "CL-002",
    name: "Jesús Pérez",
    company: "PEMEX / Nodo Operativo",
    email: "jesus.perez@pemex.gob.mx",
    phone: "+52 951 204 8810",
    zoneId: "zone-valles",
    zoneName: "Valles Centrales (Oaxaca de Juárez · Tlacolula)",
    servicePlan: "Cuarto de Datos Cat6A + Firewall OpenBSD",
    status: "ACTIVO",
    linkIds: ["link-oax-02"],
    createdAt: "2024-11-03T09:30:00.000Z",
  },
  {
    id: "cli-03",
    code: "CL-003",
    name: "Dirección de Tecnologías",
    company: "Gobierno de Oaxaca",
    email: "enlaces.ti@oaxaca.gob.mx",
    phone: "+52 951 501 5000",
    zoneId: "zone-valles",
    zoneName: "Valles Centrales (Oaxaca de Juárez · Tlacolula)",
    servicePlan: "Dorsal Fibra 10G + Microondas de Respaldo",
    status: "ACTIVO",
    linkIds: ["link-oax-01"],
    createdAt: "2023-08-20T14:00:00.000Z",
  },
  {
    id: "cli-04",
    code: "CL-004",
    name: "Coordinación Regional",
    company: "VIGS Operaciones",
    email: "operaciones@vigs.mx",
    phone: "+52 951 312 4590",
    zoneId: "zone-sierra",
    zoneName: "Sierra Sur y Mixteca Rural (Miahuatlán · Juxtlahuaca)",
    servicePlan: "Torre Enlace Largo Alcance Miahuatlán",
    status: "MANTENIMIENTO",
    linkIds: ["link-sierra-01"],
    createdAt: "2025-01-15T11:20:00.000Z",
  },
  {
    id: "cli-05",
    code: "CL-005",
    name: "Gerencia de Operaciones",
    company: "RMO Comunicaciones",
    email: "noc@rmocomunicaciones.mx",
    phone: "+52 954 559 9291",
    zoneId: "zone-costa",
    zoneName: "Costa Oaxaqueña (Puerto Escondido · Huatulco)",
    servicePlan: "Troncal Microondas 5.8 GHz Cerro Vigía",
    status: "ACTIVO",
    linkIds: ["link-rmo-01"],
    createdAt: "2022-06-01T08:00:00.000Z",
  },
];

const initialDoubts = [
  {
    id: "dbt-2001",
    code: "CON-2001",
    clientName: "Ing. Roberto Morales",
    company: "Hotel Mirador Huatulco",
    email: "rmorales@miradorhuatulco.mx",
    phone: "+52 958 587 1120",
    serviceId: "redes-telecom",
    serviceTitle: "Redes e Infraestructura",
    question:
      "¿Cuál es el tiempo estimado de instalación para un enlace dedicado de microondas hacia la zona hotelera de Tangolunda y qué garantía ofrecen ante lluvias fuertes?",
    status: "PENDIENTE",
    answer: "",
    createdAt: "2026-11-28T11:15:00.000Z",
    updatedAt: "2026-11-28T11:15:00.000Z",
  },
  {
    id: "dbt-2002",
    code: "CON-2002",
    clientName: "Lic. Mariana Solís",
    company: "Cooperativa Café Sierra Sur",
    email: "msolis@cafesierrasur.mx",
    phone: "+52 951 429 3301",
    serviceId: "data-science-python",
    serviceTitle: "Data Science y Analítica en Python",
    question:
      "Tenemos registros de producción y logística en hojas de Excel de 5 años. ¿Pueden automatizar un tablero en Python que pronostique acopio por comunidad?",
    status: "PENDIENTE",
    answer: "",
    createdAt: "2026-11-28T13:05:00.000Z",
    updatedAt: "2026-11-28T13:05:00.000Z",
  },
  {
    id: "dbt-2003",
    code: "CON-2003",
    clientName: "Alicia Díaz",
    company: "DVT Telecomunicaciones",
    email: "alicia.diaz@dvt.mx",
    phone: "+52 954 118 2400",
    serviceId: "asesoria-linux-telecom",
    serviceTitle: "Asesoría Técnica y Normativa",
    question:
      "Necesitamos validar la configuración de nuestro servidor FreeBSD de borde y ampliar la póliza mensual a dos nodos adicionales en Puerto Escondido.",
    status: "RESPONDIDA",
    answer:
      "Con gusto Alicia. Podemos agendar la auditoría remota de pf.conf este lunes y anexar los 2 nodos a su póliza actual con tarifa preferencial.",
    createdAt: "2026-11-27T16:40:00.000Z",
    updatedAt: "2026-11-28T09:20:00.000Z",
  },
];

const initialUsersDirectory = [
  {
    id: "usr-01",
    username: "fvilladolid",
    email: "ficovh@gmail.com",
    number: "9545599291",
    name: "Federico",
    lastname: "Villadolid",
    user_rol: "admin",
    createdAt: "2023-01-10T08:00:00.000Z",
  },
  {
    id: "usr-02",
    username: "dgalvez",
    email: "diego.redes@vmicrosistemas.mx",
    number: "9511023344",
    name: "Diego",
    lastname: "Gálvez Bricio",
    user_rol: "employee",
    createdAt: "2024-03-14T10:00:00.000Z",
  },
  {
    id: "usr-03",
    username: "ivalladolid",
    email: "isabel.telecom@vmicrosistemas.mx",
    number: "9541209988",
    name: "Isabel",
    lastname: "Valladolid",
    user_rol: "employee",
    createdAt: "2024-03-14T10:05:00.000Z",
  },
  {
    id: "usr-04",
    username: "adiaz",
    email: "alicia.diaz@dvt.mx",
    number: "9541182400",
    name: "Alicia",
    lastname: "Díaz",
    user_rol: "user",
    createdAt: "2025-04-12T10:00:00.000Z",
  },
  {
    id: "usr-05",
    username: "jperez",
    email: "jesus.perez@pemex.gob.mx",
    number: "9512048810",
    name: "Jesús",
    lastname: "Pérez",
    user_rol: "user",
    createdAt: "2024-11-03T09:30:00.000Z",
  },
];

class OperationsService {
  constructor() {
    this.zones = structuredClone(initialZones);
    this.technicians = structuredClone(initialTechnicians);
    this.links = structuredClone(initialLinks);
    this.tickets = structuredClone(initialTickets);
    this.clients = structuredClone(initialClients);
    this.doubts = structuredClone(initialDoubts);
    this.usersDirectory = structuredClone(initialUsersDirectory);
    this.ticketSeq = 1003;
    this.doubtSeq = 2004;
    this.clientSeq = 6;
    this.userSeq = 6;
  }

  getClients() {
    return this.clients.map((cli) => {
      const clientTickets = this.tickets.filter(
        (t) =>
          t.clientEmail.toLowerCase() === cli.email.toLowerCase() ||
          t.clientName.toLowerCase().includes(cli.name.toLowerCase())
      );
      const clientDoubts = this.doubts.filter(
        (d) =>
          d.email.toLowerCase() === cli.email.toLowerCase() ||
          d.clientName.toLowerCase().includes(cli.name.toLowerCase())
      );
      return {
        ...cli,
        ticketCount: clientTickets.length,
        openTicketCount: clientTickets.filter((t) => t.status !== "RESUELTO" && t.status !== "CANCELADO").length,
        doubtCount: clientDoubts.length,
        tickets: clientTickets,
        doubts: clientDoubts,
      };
    });
  }

  createClient(payload) {
    const seq = this.clientSeq++;
    const zone = this.zones.find((z) => z.id === payload.zoneId) || this.zones[0];
    const newClient = {
      id: `cli-0${seq}`,
      code: `CL-00${seq}`,
      name: (payload.name || "Nuevo Cliente").trim(),
      company: (payload.company || "Empresa").trim(),
      email: (payload.email || `cliente${seq}@empresa.mx`).trim(),
      phone: (payload.phone || "+52 954 000 0000").trim(),
      zoneId: zone.id,
      zoneName: zone.name,
      servicePlan: (payload.servicePlan || "Servicio administrado").trim(),
      status: "ACTIVO",
      linkIds: [],
      createdAt: new Date().toISOString(),
    };
    this.clients.unshift(newClient);
    return newClient;
  }

  getDoubts({ status } = {}) {
    return this.doubts.filter((d) => {
      if (status && d.status !== status) return false;
      return true;
    });
  }

  createDoubt(payload) {
    const seq = this.doubtSeq++;
    const now = new Date().toISOString();
    const newDoubt = {
      id: `dbt-${seq}`,
      code: `CON-${seq}`,
      clientName: (payload.clientName || payload.name || "Visitante Web").trim(),
      company: (payload.company || "Particular").trim(),
      email: (payload.email || "contacto@cliente.mx").trim(),
      phone: (payload.phone || "No especificado").trim(),
      serviceId: payload.serviceId || "redes-telecom",
      serviceTitle: payload.serviceTitle || "Consulta General",
      question: (payload.question || payload.details || "").trim(),
      status: "PENDIENTE",
      answer: "",
      createdAt: now,
      updatedAt: now,
    };

    this.doubts.unshift(newDoubt);
    emitRealtimeEvent("doubt:created", { doubt: newDoubt });
    return newDoubt;
  }

  updateDoubt(id, { status, answer }) {
    const doubt = this.doubts.find((d) => d.id === id || d.code === id);
    if (!doubt) return null;

    if (typeof answer === "string") {
      doubt.answer = answer.trim();
    }
    if (status) {
      doubt.status = status;
    } else if (doubt.answer) {
      doubt.status = "RESPONDIDA";
    }
    doubt.updatedAt = new Date().toISOString();

    emitRealtimeEvent("doubt:updated", { doubt });
    return doubt;
  }

  deleteDoubt(id) {
    const idx = this.doubts.findIndex((d) => d.id === id || d.code === id);
    if (idx === -1) return false;
    const [removed] = this.doubts.splice(idx, 1);
    emitRealtimeEvent("doubt:deleted", { id: removed.id });
    return true;
  }

  getUsersDirectory() {
    return this.usersDirectory;
  }

  createDirectoryUser({ username, email, number, name, lastname, user_role }) {
    const seq = this.userSeq++;
    const newUser = {
      id: `usr-0${seq}`,
      username: (username || email.split("@")[0]).trim(),
      email: email.trim(),
      number: (number || "9540000000").trim(),
      name: (name || "Usuario").trim(),
      lastname: (lastname || "").trim(),
      user_rol: user_role || "user",
      createdAt: new Date().toISOString(),
    };
    this.usersDirectory.unshift(newUser);

    // If role is user/client, also ensure they appear in clients list
    if (newUser.user_rol === "user") {
      const exists = this.clients.some(
        (c) => c.email.toLowerCase() === newUser.email.toLowerCase()
      );
      if (!exists) {
        this.createClient({
          name: `${newUser.name} ${newUser.lastname}`.trim(),
          company: newUser.username,
          email: newUser.email,
          phone: newUser.number,
          servicePlan: "Cuenta registrada por administrador",
        });
      }
    }

    emitRealtimeEvent("user:created", { user: newUser });
    return newUser;
  }

  deleteDirectoryUser(idOrEmail) {
    const idx = this.usersDirectory.findIndex(
      (u) => u.id === idOrEmail || u.email === idOrEmail || u.username === idOrEmail
    );
    if (idx === -1) return null;
    const [removed] = this.usersDirectory.splice(idx, 1);
    emitRealtimeEvent("user:deleted", { id: removed.id, email: removed.email });
    return removed;
  }

  getZones() {
    return this.zones.map((zone) => {
      const techs = this.technicians.filter((t) => t.zoneIds.includes(zone.id));
      const links = this.links.filter((l) => l.zoneId === zone.id);
      const openTickets = this.tickets.filter(
        (tk) => tk.zoneId === zone.id && tk.status !== "RESUELTO" && tk.status !== "CANCELADO"
      );
      return {
        ...zone,
        technicians: techs,
        linkCount: links.length,
        openTicketCount: openTickets.length,
      };
    });
  }

  getTechnicians() {
    return this.technicians.map((tech) => {
      const openLoad = this.tickets.filter(
        (t) =>
          t.assignedTechId === tech.id &&
          (t.status === "CREADO" || t.status === "EN PROCESO")
      ).length;
      return { ...tech, activeTickets: openLoad };
    });
  }

  // Algorithm required by Section 8 of propuesta-proyecto-vms.md:
  // Assign technician by coverage zone with load-balancing across open tickets.
  assignTechnicianForZone(zoneId) {
    const candidates = this.technicians.filter((t) => t.zoneIds.includes(zoneId));
    const pool = candidates.length > 0 ? candidates : this.technicians;

    let bestTech = pool[0];
    let lowestLoad = Infinity;

    for (const tech of pool) {
      const openLoad = this.tickets.filter(
        (t) =>
          t.assignedTechId === tech.id &&
          (t.status === "CREADO" || t.status === "EN PROCESO")
      ).length;
      if (openLoad < lowestLoad) {
        lowestLoad = openLoad;
        bestTech = tech;
      }
    }

    return bestTech;
  }

  getLinks({ zoneId, status } = {}) {
    return this.links.filter((l) => {
      if (zoneId && l.zoneId !== zoneId) return false;
      if (status && l.status !== status) return false;
      return true;
    });
  }

  updateLinkStatus(linkId, { status, latencyMs, throughputMbps }) {
    const link = this.links.find((l) => l.id === linkId);
    if (!link) return null;

    const validStatuses = ["OPERATIVO", "DEGRADADO", "CAIDO", "MANTENIMIENTO"];
    if (status && validStatuses.includes(status)) {
      link.status = status;
    }
    if (typeof latencyMs === "number") {
      link.latencyMs = latencyMs;
    }
    if (typeof throughputMbps === "number") {
      link.throughputMbps = throughputMbps;
    }
    link.updatedAt = new Date().toISOString();

    emitRealtimeEvent("link:updated", { link });
    return link;
  }

  getTickets({ zoneId, status, linkId, clientEmail } = {}) {
    return this.tickets.filter((t) => {
      if (zoneId && t.zoneId !== zoneId) return false;
      if (status && t.status !== status) return false;
      if (linkId && t.linkId !== linkId) return false;
      if (clientEmail && t.clientEmail.toLowerCase() !== clientEmail.toLowerCase()) {
        return false;
      }
      return true;
    });
  }

  getTicketById(id) {
    return this.tickets.find((t) => t.id === id || t.code === id) || null;
  }

  async createTicket(payload, callerUser) {
    const {
      title,
      description,
      category = "ENLACE_MICROONDAS",
      priority = "MEDIA",
      zoneId,
      linkId,
      clientName,
      clientEmail,
      coordinates,
      evidenceDataUrl,
      evidenceCaption,
    } = payload;

    const link = this.links.find((l) => l.id === linkId) || null;
    const resolvedZoneId = zoneId || link?.zoneId || this.zones[0].id;
    const zone = this.zones.find((z) => z.id === resolvedZoneId) || this.zones[0];
    const assignedTech = this.assignTechnicianForZone(zone.id);

    const seq = this.ticketSeq++;
    const code = `VMS-${seq}`;
    const now = new Date().toISOString();
    const resolvedEmail = callerUser?.email || clientEmail || "cliente@vmicrosistemas.mx";

    const evidence = [];
    if (evidenceDataUrl) {
      evidence.push({
        id: `ev-${Date.now()}`,
        caption: evidenceCaption || "Evidencia fotográfica adjunta al reporte",
        uploadedAt: now,
        dataUrl: evidenceDataUrl,
      });
    }

    const newTicket = {
      id: `tkt-${seq}`,
      code,
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      status: "CREADO",
      zoneId: zone.id,
      zoneName: zone.name,
      linkId: link?.id || null,
      linkName: link?.name || "Infraestructura General de Zona",
      clientEmail: resolvedEmail,
      clientName: clientName || resolvedEmail.split("@")[0],
      assignedTechId: assignedTech.id,
      assignedTechName: assignedTech.name,
      assignedTechEmail: assignedTech.email,
      coordinates: coordinates || link?.coordinates || zone.center,
      evidence,
      rating: null,
      history: [
        {
          status: "CREADO",
          note: `Ticket registrado y asignado automáticamente por zona (${zone.code}) a ${assignedTech.name}.`,
          at: now,
          by: resolvedEmail,
        },
      ],
      resolutionNotes: "",
      createdAt: now,
      updatedAt: now,
    };

    this.tickets.unshift(newTicket);

    const emailNotification = await sendTicketLifecycleEmail({
      to: resolvedEmail,
      event: "CREADO",
      ticket: newTicket,
      technician: assignedTech,
    });

    emitRealtimeEvent("ticket:created", {
      ticket: newTicket,
      notification: emailNotification,
    });

    return { ticket: newTicket, notification: emailNotification };
  }

  async updateTicketStatus(ticketId, { status, resolutionNotes, assignedTechId }, callerUser) {
    const ticket = this.getTicketById(ticketId);
    if (!ticket) return null;

    const validStatuses = ["CREADO", "EN PROCESO", "RESUELTO", "CANCELADO"];
    if (status && !validStatuses.includes(status)) {
      throw new Error(`Invalid status. Allowed: ${validStatuses.join(", ")}`);
    }

    if (assignedTechId) {
      const tech = this.technicians.find((t) => t.id === assignedTechId);
      if (tech) {
        ticket.assignedTechId = tech.id;
        ticket.assignedTechName = tech.name;
        ticket.assignedTechEmail = tech.email;
      }
    }

    if (status) {
      ticket.status = status;
    }
    if (typeof resolutionNotes === "string") {
      ticket.resolutionNotes = resolutionNotes.trim();
    }

    const now = new Date().toISOString();
    ticket.updatedAt = now;
    ticket.history.push({
      status: ticket.status,
      note:
        resolutionNotes?.trim() ||
        `Estado actualizado a ${ticket.status} por ${callerUser?.email || ticket.assignedTechName}`,
      at: now,
      by: callerUser?.email || ticket.assignedTechEmail,
    });

    const emailNotification = await sendTicketLifecycleEmail({
      to: ticket.clientEmail,
      event: ticket.status,
      ticket,
    });

    emitRealtimeEvent("ticket:updated", {
      ticket,
      notification: emailNotification,
    });

    return { ticket, notification: emailNotification };
  }

  addTicketEvidence(ticketId, { dataUrl, caption }, callerUser) {
    const ticket = this.getTicketById(ticketId);
    if (!ticket) return null;

    const item = {
      id: `ev-${Date.now()}`,
      caption: caption || "Evidencia fotográfica de campo",
      uploadedAt: new Date().toISOString(),
      uploadedBy: callerUser?.email || ticket.clientEmail,
      dataUrl,
    };

    ticket.evidence.push(item);
    ticket.updatedAt = item.uploadedAt;
    ticket.history.push({
      status: ticket.status,
      note: `Evidencia fotográfica adjuntada: "${item.caption}"`,
      at: item.uploadedAt,
      by: item.uploadedBy,
    });

    emitRealtimeEvent("ticket:updated", { ticket });
    return { ticket, evidence: item };
  }

  rateTicket(ticketId, { score, comment }, callerUser) {
    const ticket = this.getTicketById(ticketId);
    if (!ticket) return null;

    const numericScore = Number(score);
    if (!numericScore || numericScore < 1 || numericScore > 5) {
      throw new Error("Rating score must be between 1 and 5");
    }

    const now = new Date().toISOString();
    ticket.rating = {
      score: numericScore,
      comment: comment?.trim() || "Servicio confirmado por el cliente.",
      ratedAt: now,
      ratedBy: callerUser?.email || ticket.clientEmail,
    };
    ticket.updatedAt = now;
    ticket.history.push({
      status: ticket.status,
      note: `Cliente calificó el servicio con ${numericScore}/5 estrellas.`,
      at: now,
      by: callerUser?.email || ticket.clientEmail,
    });

    emitRealtimeEvent("ticket:updated", { ticket });
    return ticket;
  }

  getOverviewMetrics() {
    const totalTickets = this.tickets.length;
    const openTickets = this.tickets.filter(
      (t) => t.status === "CREADO" || t.status === "EN PROCESO"
    ).length;
    const resolvedTickets = this.tickets.filter((t) => t.status === "RESUELTO").length;
    const operationalLinks = this.links.filter((l) => l.status === "OPERATIVO").length;
    const rated = this.tickets.filter((t) => t.rating?.score);
    const avgRating =
      rated.length > 0
        ? Number(
            (
              rated.reduce((acc, t) => acc + t.rating.score, 0) / rated.length
            ).toFixed(2)
          )
        : 5.0;

    return {
      totalTickets,
      openTickets,
      resolvedTickets,
      totalLinks: this.links.length,
      operationalLinks,
      totalZones: this.zones.length,
      avgRating,
      notificationsSent: getNotificationHistory().length,
      totalClients: this.clients.length,
      totalDoubts: this.doubts.length,
      pendingDoubts: this.doubts.filter((d) => d.status === "PENDIENTE").length,
      totalUsers: this.usersDirectory.length,
    };
  }
}

const operationsService = new OperationsService();
export { OperationsService };
export default operationsService;
