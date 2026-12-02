// documentation: docs/backend/models.md
// Datos que TODAVÍA viven en memoria: dudas del sitio web y el directorio local
// de usuarios del panel de administración. Su migración a Supabase está
// pendiente (ver docs/backend/database.md). Cada instancia arranca con los
// mismos datos sintéticos de demostración.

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

export function createMemoryStore() {
  return {
    doubts: structuredClone(initialDoubts),
    doubtSeq: 2004,
    usersDirectory: structuredClone(initialUsersDirectory),
    userSeq: 6,
  };
}

const memoryStore = createMemoryStore();
export default memoryStore;
