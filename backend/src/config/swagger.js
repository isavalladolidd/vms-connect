// documentation: docs/backend/routes-operations.md

const ID_TICKET = { name: "id", in: "path", required: true, schema: { type: "string" }, example: "VMS-1001", description: "Id numérico o código VMS-####" };
const ID_LINK = { name: "id", in: "path", required: true, schema: { type: "string" }, example: "link-rmo-02" };
const ID_CLIENT = { name: "id", in: "path", required: true, schema: { type: "string" }, example: "CL-001", description: "Id numérico o código CL-###" };
const swaggerDocument = {
  openapi: "3.0.3",
  info: {
    title: "VMS Connect API — V Microsistemas",
    version: "1.0.0",
    description:
      "API HTTP/REST y canal WebSocket (Socket.IO) para VMS Connect (V Microsistemas): Autenticación con Supabase JWT, gestión de usuarios con RLS, tickets de soporte con asignación automática por zona, monitoreo de enlaces/torres de microondas, geolocalización, evidencia fotográfica y notificaciones por correo.",
    contact: {
      name: "Ingeniería V Microsistemas",
      email: "ficovh@gmail.com",
    },
  },
  servers: [
    {
      // Relativa: "Try it out" usa el mismo host y puerto desde donde se abrió /api-docs
      url: "/",
      description: "Servidor actual",
    },
  ],
  components: {
    securitySchemes: {
      BearerTokenGlobal: {
        type: "http",
        scheme: "bearer",
        description:
          "Shared application secret (`SUPER_SECRET_KEY`) required by `/auth/login`, `/auth/signup`, and `/auth/refresh`.",
      },
      SupabaseJWT: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description:
          "User `access_token` returned by `/auth/login` or `/auth/refresh`.",
      },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          error: { type: "string" },
        },
      },
      AuthSessionResponse: {
        type: "object",
        properties: {
          access_token: { type: "string" },
          refresh_token: { type: "string" },
          expires_at: { type: "integer" },
          user: {
            type: "object",
            properties: {
              id: { type: "string" },
              email: { type: "string" },
            },
          },
        },
      },
      TicketCreateRequest: {
        type: "object",
        required: ["title", "description"],
        properties: {
          title: {
            type: "string",
            example: "Pérdida de enlace microondas en Torre Tonameca",
          },
          description: {
            type: "string",
            example: "El enlace presenta degradación de señal tras lluvia intensa.",
          },
          category: {
            type: "string",
            enum: [
              "ENLACE_MICROONDAS",
              "SERVIDORES_LINUX_BSD",
              "RUTEADORES_RED",
              "DESARROLLO_WEB",
              "DATA_SCIENCE",
            ],
            example: "ENLACE_MICROONDAS",
          },
          priority: {
            type: "string",
            enum: ["BAJA", "MEDIA", "ALTA", "CRITICA"],
            example: "ALTA",
          },
          zoneId: { type: "string", example: "zone-costa" },
          linkId: { type: "string", example: "link-rmo-02" },
          clientName: { type: "string", example: "Alicia Díaz" },
          evidenceDataUrl: {
            type: "string",
            description: "Optional Base64 data URL image of installation/incident",
          },
          evidenceCaption: {
            type: "string",
            example: "Fotografía del rack y estado de LEDs",
          },
        },
      },
      LinkRequest: {
        type: "object",
        required: ["code", "name", "type", "zoneId", "coordinates"],
        properties: {
          code: { type: "string", example: "TORRE-HUATULCO-01", description: "Único. El id se deriva de él (link-torre-huatulco-01)" },
          name: { type: "string", example: "Torre Huatulco" },
          type: { type: "string", example: "TORRE_MICROONDAS" },
          zoneId: { type: "string", example: "zone-costa" },
          clientId: { type: "string", nullable: true, example: "CL-005" },
          coordinates: {
            type: "object",
            properties: { lat: { type: "number", example: 15.77 }, lng: { type: "number", example: -96.13 } },
          },
          status: { type: "string", enum: ["OPERATIVO", "DEGRADADO", "CAIDO", "MANTENIMIENTO"] },
          frequencyGhz: { type: "string", example: "5.8 GHz PtP" },
          throughputMbps: { type: "number", example: 300 },
          latencyMs: { type: "number", example: 4.2 },
        },
      },
      ClientUpdateRequest: {
        type: "object",
        properties: {
          name: { type: "string" },
          company: { type: "string" },
          email: { type: "string" },
          phone: { type: "string" },
          zoneId: { type: "string" },
          servicePlan: { type: "string" },
          status: { type: "string", enum: ["ACTIVO", "MANTENIMIENTO", "SUSPENDIDO", "INACTIVO"] },
        },
      },
    },
  },
  paths: {
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Iniciar sesión con correo y contraseña",
        security: [{ BearerTokenGlobal: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: "usuario@empresa.mx" },
                  password: { type: "string", example: "secret123" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Sesión autenticada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AuthSessionResponse" },
              },
            },
          },
          400: { description: "Email y contraseña requeridos" },
          401: { description: "Credenciales inválidas" },
          403: { description: "SUPER_SECRET_KEY inválida" },
        },
      },
    },
    "/auth/signup": {
      post: {
        tags: ["Auth"],
        summary: "Registrar nueva cuenta de usuario",
        security: [{ BearerTokenGlobal: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: "nuevo@empresa.mx" },
                  password: { type: "string", example: "secret123" },
                  name: { type: "string", example: "Ing. Carlos Mendoza" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Usuario registrado en Supabase" },
          400: { description: "Datos inválidos o contraseña menor a 6 caracteres" },
        },
      },
    },
    "/auth/refresh": {
      post: {
        tags: ["Auth"],
        summary: "Renovar sesión con refresh_token",
        security: [{ BearerTokenGlobal: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["refresh_token"],
                properties: {
                  refresh_token: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Nuevos tokens de sesión emitidos" },
          400: { description: "Falta refresh_token" },
          401: { description: "Refresh token inválido" },
        },
      },
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Revocar sesión activa en Supabase",
        security: [{ SupabaseJWT: [] }],
        responses: {
          200: { description: "Sesión cerrada ({ ok: true })" },
          401: { description: "Token JWT faltante o inválido" },
        },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Obtener usuario autenticado actual",
        security: [{ SupabaseJWT: [] }],
        responses: {
          200: { description: "Datos del usuario ({ id, email })" },
          401: { description: "Token inválido o expirado" },
        },
      },
    },
    "/users": {
      get: {
        tags: ["Users"],
        summary: "Consultar usuario por email o user_id (RLS aplicado)",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          {
            name: "email",
            in: "query",
            schema: { type: "string" },
            description: "Correo electrónico a buscar",
          },
          {
            name: "user_id",
            in: "query",
            schema: { type: "string" },
            description: "ID de usuario a buscar",
          },
        ],
        responses: {
          200: { description: "Resultado de búsqueda ({ user_by_id, user_by_email })" },
          406: { description: "Se requiere email o user_id" },
        },
      },
      post: {
        tags: ["Users"],
        summary: "Crear registro en tabla users (Solo rol admin + RLS)",
        security: [{ SupabaseJWT: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "username",
                  "email",
                  "number",
                  "name",
                  "lastname",
                  "user_role",
                ],
                properties: {
                  username: { type: "string", example: "cmendoza" },
                  email: { type: "string", example: "cmendoza@empresa.mx" },
                  number: { type: "string", example: "9545599291" },
                  name: { type: "string", example: "Carlos" },
                  lastname: { type: "string", example: "Mendoza" },
                  user_role: {
                    type: "string",
                    enum: ["user", "admin", "employee"],
                    example: "user",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Usuario creado ({ created: true })" },
          403: { description: "Forbidden (requiere rol admin)" },
          406: { description: "Rol no soportado" },
        },
      },
    },
    "/zones": {
      get: {
        tags: ["Infrastructure & Geo"],
        summary: "Listar zonas de cobertura geográficas y técnicos asignados",
        responses: {
          200: { description: "Lista de zonas con coordenadas y conteo de enlaces" },
        },
      },
    },
    "/technicians": {
      get: {
        tags: ["Infrastructure & Geo"],
        summary: "Listar técnicos/operadores y su carga actual de tickets abiertos",
        security: [{ SupabaseJWT: [] }],
        responses: {
          200: { description: "Lista de técnicos por zona" },
        },
      },
    },
    "/links": {
      get: {
        tags: ["Infrastructure & Geo"],
        summary: "Listar torres y enlaces de microondas geolocalizados",
        parameters: [
          {
            name: "zoneId",
            in: "query",
            schema: { type: "string" },
            description: "Filtrar por ID de zona (ej. zone-costa)",
          },
          {
            name: "status",
            in: "query",
            schema: {
              type: "string",
              enum: ["OPERATIVO", "DEGRADADO", "CAIDO", "MANTENIMIENTO"],
            },
          },
        ],
        responses: {
          200: { description: "Enlaces geolocalizados y métricas globales" },
        },
      },
      post: {
        tags: ["Infrastructure & Geo"],
        summary: "Crear enlace/torre (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/LinkRequest" } } },
        },
        responses: {
          201: { description: "Enlace creado (emite WebSocket link:created)" },
          400: { description: "Datos inválidos o zona/cliente inexistente" },
          403: { description: "Requiere user_rol = 'admin'" },
          409: { description: "El código ya existe" },
        },
      },
    },
    "/links/{id}": {
      get: {
        tags: ["Infrastructure & Geo"],
        summary: "Detalle de un enlace/torre (público)",
        parameters: [ID_LINK],
        responses: { 200: { description: "Enlace" }, 404: { description: "No encontrado" } },
      },
      patch: {
        tags: ["Infrastructure & Geo"],
        summary: "Editar enlace/torre (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        parameters: [ID_LINK],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/LinkRequest" } } },
        },
        responses: {
          200: { description: "Enlace actualizado" },
          400: { description: "Datos inválidos" },
          404: { description: "No encontrado" },
        },
      },
      delete: {
        tags: ["Infrastructure & Geo"],
        summary: "Eliminar enlace/torre (Solo user_rol = 'admin'). Sus tickets se conservan sin enlace.",
        security: [{ SupabaseJWT: [] }],
        parameters: [ID_LINK],
        responses: { 200: { description: "Eliminado" }, 404: { description: "No encontrado" } },
      },
    },
    "/links/{id}/status": {
      patch: {
        tags: ["Infrastructure & Geo"],
        summary: "Actualizar estado o telemetría de un enlace/torre (emite WebSocket link:updated)",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            example: "link-rmo-02",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  status: {
                    type: "string",
                    enum: ["OPERATIVO", "DEGRADADO", "CAIDO", "MANTENIMIENTO"],
                  },
                  latencyMs: { type: "number", example: 5.4 },
                  throughputMbps: { type: "number", example: 320 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Enlace actualizado y emitido por WebSocket" },
          404: { description: "Enlace no encontrado" },
        },
      },
    },
    "/tickets": {
      get: {
        tags: ["Tickets & Support"],
        summary: "Listar tickets de soporte e historial por cliente, zona o enlace",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          { name: "zoneId", in: "query", schema: { type: "string" } },
          {
            name: "status",
            in: "query",
            schema: {
              type: "string",
              enum: ["CREADO", "EN PROCESO", "RESUELTO", "CANCELADO"],
            },
          },
          { name: "linkId", in: "query", schema: { type: "string" } },
          { name: "clientEmail", in: "query", schema: { type: "string" } },
        ],
        responses: {
          200: { description: "Lista de tickets e indicadores de operación" },
        },
      },
      post: {
        tags: ["Tickets & Support"],
        summary:
          "Crear ticket de falla/soporte (asigna técnico por zona, envía correo y emite WebSocket ticket:created)",
        security: [{ SupabaseJWT: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/TicketCreateRequest" },
            },
          },
        },
        responses: {
          201: { description: "Ticket creado con asignación automática y notificación" },
          400: { description: "Faltan campos obligatorios (title, description)" },
        },
      },
    },
    "/tickets/{id}": {
      get: {
        tags: ["Tickets & Support"],
        summary: "Obtener detalle, historial y evidencias de un ticket",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            example: "VMS-1001",
          },
        ],
        responses: {
          200: { description: "Detalle del ticket (evidencias con URL firmada temporal)" },
          404: { description: "Ticket no encontrado" },
        },
      },
      patch: {
        tags: ["Tickets & Support"],
        summary: "Editar título, descripción, categoría, prioridad, zona, enlace o coordenadas",
        security: [{ SupabaseJWT: [] }],
        parameters: [ID_TICKET],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  category: { type: "string" },
                  priority: { type: "string", enum: ["BAJA", "MEDIA", "ALTA", "CRITICA"] },
                  zoneId: { type: "string" },
                  linkId: { type: "string", nullable: true },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Ticket actualizado y registrado en el historial" },
          400: { description: "Datos inválidos" },
          404: { description: "Ticket no encontrado" },
        },
      },
      delete: {
        tags: ["Tickets & Support"],
        summary: "Eliminar ticket con su historial y archivos de evidencia (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        parameters: [ID_TICKET],
        responses: {
          200: { description: "Ticket eliminado" },
          403: { description: "Requiere user_rol = 'admin'" },
          404: { description: "Ticket no encontrado" },
        },
      },
    },
    "/tickets/{id}/status": {
      patch: {
        tags: ["Tickets & Support"],
        summary:
          "Actualizar estado del ticket (EN PROCESO, RESUELTO, CANCELADO), notificar por correo y WebSocket",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            example: "VMS-1001",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  status: {
                    type: "string",
                    enum: ["CREADO", "EN PROCESO", "RESUELTO", "CANCELADO"],
                  },
                  resolutionNotes: {
                    type: "string",
                    example: "Antena realineada y enlace estable con SNR -55 dBm.",
                  },
                  assignedTechId: { type: "string", example: "tech-01" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Ticket actualizado y cliente notificado" },
          404: { description: "Ticket no encontrado" },
        },
      },
    },
    "/tickets/{id}/evidence": {
      get: {
        tags: ["Tickets & Support"],
        summary: "Listar evidencias del ticket con URL firmada de Supabase Storage (expira en 1 h)",
        security: [{ SupabaseJWT: [] }],
        parameters: [ID_TICKET],
        responses: { 200: { description: "Evidencias" }, 401: { description: "Requiere sesión" }, 404: { description: "Ticket no encontrado" } },
      },
      post: {
        tags: ["Tickets & Support"],
        summary: "Adjuntar evidencia fotográfica a un ticket",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            example: "VMS-1001",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["dataUrl"],
                properties: {
                  dataUrl: {
                    type: "string",
                    example: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...",
                  },
                  caption: {
                    type: "string",
                    example: "Evidencia fotográfica de instalación en rack",
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Imagen subida a Supabase Storage (bucket privado ticket-evidence) y referencia guardada" },
          400: { description: "No es una imagen PNG/JPEG/WEBP/GIF en base64" },
          404: { description: "Ticket no encontrado" },
          413: { description: "La imagen supera 5 MB" },
        },
      },
    },
    "/tickets/{id}/rating": {
      post: {
        tags: ["Tickets & Support"],
        summary: "Calificar el servicio recibido en un ticket (1 a 5 estrellas)",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            example: "VMS-1001",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["score"],
                properties: {
                  score: { type: "integer", minimum: 1, maximum: 5, example: 5 },
                  comment: {
                    type: "string",
                    example: "Atención muy rápida y enlace funcionando al 100%.",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Calificación almacenada" },
          400: { description: "Puntaje fuera de rango (1-5)" },
        },
      },
    },
    "/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "Consultar bitácora de notificaciones automáticas enviadas por correo",
        security: [{ SupabaseJWT: [] }],
        responses: {
          200: { description: "Lista de correos enviados durante el ciclo de vida de tickets" },
        },
      },
    },
    "/clients": {
      get: {
        tags: ["Admin Panel"],
        summary: "Listar clientes con sus dudas y tickets asociados (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        responses: {
          200: { description: "Directorio de clientes y métricas" },
          401: { description: "Token JWT requerido" },
          403: { description: "Forbidden (requiere user_rol = 'admin')" },
        },
      },
      post: {
        tags: ["Admin Panel"],
        summary: "Registrar nuevo cliente en el directorio (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email"],
                properties: {
                  name: { type: "string", example: "Ing. Carlos Mendoza" },
                  company: { type: "string", example: "Grupo Hotelero Costa" },
                  email: { type: "string", example: "cmendoza@hotelcosta.mx" },
                  phone: { type: "string", example: "+52 954 110 2233" },
                  zoneId: { type: "string", example: "zone-costa" },
                  servicePlan: { type: "string", example: "Enlace Inalámbrico Empresarial" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Cliente registrado" },
          400: { description: "Datos inválidos" },
          409: { description: "El correo ya está registrado" },
        },
      },
    },
    "/clients/{id}": {
      get: {
        tags: ["Admin Panel"],
        summary: "Detalle de un cliente con sus tickets y dudas (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        parameters: [ID_CLIENT],
        responses: { 200: { description: "Cliente" }, 404: { description: "No encontrado" } },
      },
      patch: {
        tags: ["Admin Panel"],
        summary: "Actualizar cliente (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        parameters: [ID_CLIENT],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/ClientUpdateRequest" } } },
        },
        responses: { 200: { description: "Cliente actualizado" }, 400: { description: "Datos inválidos" }, 404: { description: "No encontrado" } },
      },
      delete: {
        tags: ["Admin Panel"],
        summary: "Baja del cliente (Solo user_rol = 'admin'). Sus tickets y enlaces se conservan sin cliente.",
        security: [{ SupabaseJWT: [] }],
        parameters: [ID_CLIENT],
        responses: { 200: { description: "Cliente eliminado" }, 404: { description: "No encontrado" } },
      },
    },
    "/doubts": {
      get: {
        tags: ["Admin Panel"],
        summary: "Listar dudas y consultas recibidas de clientes (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          {
            name: "status",
            in: "query",
            schema: { type: "string", enum: ["PENDIENTE", "RESPONDIDA"] },
          },
        ],
        responses: {
          200: { description: "Lista de dudas y consultas" },
        },
      },
      post: {
        tags: ["Admin Panel"],
        summary: "Registrar una nueva duda o consulta de cliente",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["clientName", "question"],
                properties: {
                  clientName: { type: "string", example: "Ing. Laura Hernández" },
                  company: { type: "string", example: "Transportes Oaxaca" },
                  email: { type: "string", example: "laura@transportesoax.mx" },
                  phone: { type: "string", example: "+52 951 220 3344" },
                  serviceId: { type: "string", example: "redes-telecom" },
                  serviceTitle: { type: "string", example: "Redes e Infraestructura" },
                  question: {
                    type: "string",
                    example: "¿Pueden enlazar dos sucursales a 15 km de distancia en Valles Centrales?",
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Duda registrada" },
        },
      },
    },
    "/doubts/{id}": {
      patch: {
        tags: ["Admin Panel"],
        summary: "Responder o actualizar el estado de una duda de cliente (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, example: "dbt-2001" },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  status: { type: "string", enum: ["PENDIENTE", "RESPONDIDA"] },
                  answer: {
                    type: "string",
                    example: "Sí, contamos con línea de vista desde el cerro y equipos de 5.8 GHz.",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Consulta actualizada" },
        },
      },
      delete: {
        tags: ["Admin Panel"],
        summary: "Eliminar una consulta del listado (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, example: "dbt-2001" },
        ],
        responses: {
          200: { description: "Consulta eliminada" },
        },
      },
    },
    "/admin/users": {
      get: {
        tags: ["Admin Panel"],
        summary: "Listar todos los usuarios registrados en el sistema (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        responses: {
          200: { description: "Directorio de usuarios" },
          401: { description: "Token JWT requerido" },
          403: { description: "Forbidden (requiere user_rol = 'admin')" },
        },
      },
      post: {
        tags: ["Admin Panel"],
        summary: "Crear un nuevo usuario con columna user_rol ('user' | 'employee' | 'admin') (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email"],
                properties: {
                  username: { type: "string", example: "cmendoza" },
                  email: { type: "string", example: "cmendoza@empresa.mx" },
                  number: { type: "string", example: "9545599291" },
                  name: { type: "string", example: "Carlos" },
                  lastname: { type: "string", example: "Mendoza" },
                  user_role: {
                    type: "string",
                    enum: ["user", "employee", "admin"],
                    example: "user",
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Usuario creado" },
        },
      },
    },
    "/admin/users/{id}": {
      delete: {
        tags: ["Admin Panel"],
        summary: "Eliminar un usuario por ID o correo (Solo user_rol = 'admin')",
        security: [{ SupabaseJWT: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, example: "usr-05" },
        ],
        responses: {
          200: { description: "Usuario eliminado" },
        },
      },
    },
  },
};

export default swaggerDocument;
