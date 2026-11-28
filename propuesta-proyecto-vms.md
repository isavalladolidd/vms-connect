# Propuesta de proyecto integrador

## Datos generales
- Estudiante o integrantes del equipo:
  - [Nombre integrante 1]
  - [Nombre integrante 2, si aplica]
  - [Nombre integrante 3, si aplica]
- Tamaño del equipo: 2 o 3 personas *(ajustar a 1 si el proyecto es individual — ver nota de alcance más abajo)*
- Responsabilidades iniciales:
  - Integrante 1: Diseño de arquitectura, API HTTP/REST y modelo de datos
  - Integrante 2: API/canal WebSocket, autenticación y autorización
  - Integrante 3: Integración externa (mapas), funcionalidad avanzada (evidencia fotográfica) y pruebas
- Nombre tentativo del proyecto: **VMS Connect**
- Fecha: 1 de septiembre de 2026
- Tecnologías consideradas: Node.js (Express o NestJS), PostgreSQL (con extensión PostGIS para datos geográficos), Socket.IO para WebSocket, JWT para autenticación, Jest/Supertest para pruebas, Docker para despliegue, Mapbox/OpenStreetMap para geolocalización.

## 1. Problema o necesidad

V Microsistemas es una empresa establecida desde el año 2000 que ofrece servicio y soporte de equipos de cómputo, administración de servidores Linux/BSD, routers, y desde hace varios años provee internet en zonas rurales mediante enlaces de microondas. Actualmente, la gestión de reportes de falla, solicitudes de soporte y seguimiento del estado de los enlaces inalámbricos se realiza de manera informal (llamadas telefónicas o mensajería), sin un sistema centralizado que permita registrar tickets, dar seguimiento a su resolución, ubicar geográficamente los enlaces y clientes, ni notificar automáticamente el estado de un reporte. Esto genera pérdida de información, tiempos de respuesta más largos y dificultad para priorizar la atención en zonas rurales donde el acceso físico a los sitios es más complicado. Un sistema web que centralice la gestión de tickets, permita monitorear en tiempo real el estado de los enlaces y ubique geográficamente la infraestructura, ayudaría a la empresa a mantener su compromiso de servicio, honestidad y profesionalismo, mejorando los tiempos de atención y dando visibilidad tanto a clientes como a técnicos sobre el estado de cada solicitud.

## 2. Objetivo general

Diseñar e implementar una aplicación web (VMS Connect) que permita a los clientes de V Microsistemas reportar incidencias de servicio (internet, soporte técnico), y a los técnicos de la empresa dar seguimiento y resolución a dichos reportes, con visibilidad en tiempo real del estado de los tickets y de los enlaces/torres asociados, geolocalización de la infraestructura y clientes, y notificaciones automáticas por correo durante el ciclo de vida de cada solicitud.

## 3. Usuarios y roles

| Rol | Responsabilidades principales |
|---|---|
| Cliente | Registrarse, crear reportes/tickets de falla o solicitud de servicio, adjuntar evidencia fotográfica, consultar el estado de sus tickets en tiempo real, calificar el servicio recibido |
| Técnico/Operador | Consultar tickets asignados según su zona, actualizar el estado de un ticket, consultar el mapa de enlaces y clientes, registrar la resolución de la incidencia |
| Administrador *(rol adicional opcional)* | Gestionar usuarios, zonas de cobertura, enlaces/torres y ver reportes generales |

Integrante responsable inicial sugerido: Cliente/Ticket → Integrante 1; Técnico/Enlaces y mapa → Integrante 3; Autenticación/roles → Integrante 2.

## 4. Alcance

### Incluye
- Registro e inicio de sesión con roles (Cliente, Técnico y Administrador).
- Creación, consulta y seguimiento de tickets de soporte/falla de servicio.
- Actualización en tiempo real del estado de los tickets y de los enlaces vía WebSocket.
- Asignación de técnico por zona de cobertura.
- Notificaciones automáticas por correo (ticket creado, asignado, resuelto).
- Geolocalización en mapa de torres/enlaces y clientes.
- Carga de evidencia fotográfica en los tickets (instalación o incidencia).
- Historial de tickets por cliente y por enlace.

### No incluye
- Facturación o cobros reales.
- Aplicación móvil nativa.
- Monitoreo real vía SNMP/hardware físico (se simulará el estado de los enlaces con datos controlados).
- Chat en tiempo real entre cliente y técnico (solo notificación de estado).

**Nota de alcance:** si el proyecto se desarrolla de forma individual, se recomienda limitarse a 3-5 entidades y dos roles (Cliente y Técnico, sin Administrador separado) y considerar solo una funcionalidad avanzada (por ejemplo, notificaciones por correo) en lugar de dos.

## 5. Flujo principal

1. El cliente inicia sesión en la plataforma.
2. El cliente crea un reporte de falla o solicitud, indicando el enlace/zona afectada y, opcionalmente, adjunta una fotografía.
3. El sistema valida la información y registra el ticket con estado inicial (`CREADO`).
4. El sistema asigna o sugiere un técnico según la zona de cobertura.
5. El técnico revisa el ticket, actualiza su estado (`EN PROCESO`, `RESUELTO`, `CANCELADO`).
6. El sistema notifica al cliente en tiempo real (WebSocket) y por correo cada cambio de estado relevante.
7. El cliente confirma la resolución y puede calificar el servicio recibido.

## 6. Funcionalidades principales

| Prioridad | Funcionalidad | Descripción |
|---|---|---|
| MVP | Registro/login con roles | Autenticación con JWT y control de acceso por rol (cliente, técnico, administrador) |
| MVP | Gestión de tickets | Creación, consulta, actualización y cierre de tickets de soporte |
| MVP | Estado en tiempo real | Actualización vía WebSocket del estado de tickets y enlaces sin recargar la página |
| Importante | Asignación por zona | Asignación de técnicos a tickets según la zona de cobertura del cliente/enlace |
| Importante | Notificaciones por correo | Envío automático de correos ante cambios de estado del ticket |
| Importante | Historial y calificación | Consulta de historial de tickets por cliente/enlace y calificación del servicio |
| Avanzada | Mapa de infraestructura | Geolocalización de torres, enlaces y clientes mediante API de mapas |
| Avanzada | Evidencia fotográfica | Carga y visualización de fotografías asociadas a un ticket (instalación/incidencia) |

## 7. Entidades principales

| Entidad | Información que almacenará |
|---|---|
| Usuario | Datos de acceso, nombre, correo, contraseña (hash), rol |
| Cliente | Datos de contacto, zona de cobertura, enlace(s) asociado(s), ubicación |
| Enlace/Torre | Identificador, tipo (torre/nodo/microondas), zona, coordenadas, estado |
| Ticket | Descripción, tipo de reporte, estado, fechas, cliente, enlace relacionado, técnico asignado |
| Zona de cobertura | Nombre de zona, área geográfica aproximada, técnicos asociados |
| Evidencia | Archivo/foto, ticket relacionado, fecha de carga |

## 8. Requisitos técnicos previstos

- API HTTP/REST: Node.js con Express o NestJS, arquitectura por capas (controladores, servicios, acceso a datos), DTOs para validación de entrada/salida.
- API o canal WebSocket: Socket.IO (o WS nativo) para notificar cambios de estado de tickets y enlaces en tiempo real, con autenticación mediante el mismo token JWT.
- Base de datos: PostgreSQL (relacional), con extensión PostGIS para almacenar y consultar coordenadas de torres/clientes de forma eficiente.
- Autenticación y autorización: JWT con roles (cliente, técnico, administrador) y middleware de autorización por endpoint y por evento WebSocket.
- Pruebas: Jest para pruebas unitarias de la lógica de negocio (reglas de asignación, validaciones); Supertest para pruebas de integración de los endpoints principales; simulación del servicio de correo en pruebas.
- Integración externa: API de mapas/geolocalización (Mapbox o Leaflet + OpenStreetMap) para mostrar torres, zonas y clientes; servicio de correo (por ejemplo, Nodemailer con SMTP o un proveedor como SendGrid) para notificaciones.
- Funcionalidad avanzada: carga y almacenamiento de evidencia fotográfica (por ejemplo, con almacenamiento local o un bucket S3-compatible).
- Algoritmo, modelo o servicio especializado, si aplica: regla de asignación de técnico por zona con balanceo simple por carga de tickets abiertos.
- Despliegue: contenedor Docker desplegado en un servicio en la nube (Render, Railway o AWS EC2/App Runner), base de datos administrada, HTTPS habilitado, variables de entorno para credenciales y llaves de API.

## 9. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|---|---|---|
| El alcance combinado (mapa + tiempo real + fotos + correo) puede ser demasiado grande | Alto | Priorizar MVP (tickets + WebSocket) en las primeras etapas y dejar mapa/fotos para etapas intermedias; reducir a una sola funcionalidad avanzada si el equipo es individual |
| La API de mapas puede tener límites de uso gratuito o requerir llave de API | Medio | Usar Leaflet + OpenStreetMap (sin costo) como alternativa a Mapbox si es necesario |
| No se cuenta con datos reales de enlaces/torres de VMS | Medio | Generar datos sintéticos de zonas y enlaces representativos para la demostración |
| El modelo de datos puede cambiar al integrar geolocalización | Medio | Definir el modelo de datos y las entidades desde la etapa de arquitectura conceptual, antes de programar |
| Envío de correos reales puede ser bloqueado o limitado en pruebas | Bajo | Usar un servicio de correo simulado/sandbox (por ejemplo Mailtrap) durante desarrollo y pruebas |

## 10. Plan inicial de trabajo

1. Diseño de arquitectura, modelo de datos, API HTTP/REST y definición inicial del canal WebSocket.
2. Implementación de persistencia (PostgreSQL/PostGIS), migraciones y datos iniciales de zonas/enlaces.
3. Flujo principal completo (creación y seguimiento de tickets) y eventos en tiempo real vía WebSocket.
4. Integración externa (mapa de infraestructura) y funcionalidad avanzada (notificaciones por correo y/o evidencia fotográfica).
5. Autenticación, autorización por rol y revisión de seguridad (contraseñas, endpoints privados, manejo de secretos).
6. Pruebas finales, despliegue en ambiente accesible con HTTPS y documentación técnica y de la API.

## 11. Criterios de éxito

- El cliente puede crear un ticket y ver su estado actualizarse en tiempo real sin recargar la página.
- El técnico puede consultar y actualizar los tickets asignados a su zona.
- Los correos de notificación se envían correctamente ante cambios de estado.
- El mapa muestra correctamente la ubicación de torres/enlaces y clientes.
- Los permisos se aplican de acuerdo con el rol del usuario (cliente, técnico, administrador).
- Las pruebas unitarias y de integración principales pasan correctamente.
- La aplicación es accesible públicamente mediante una URL con HTTPS.

## 12. Participación individual o del equipo

| Estudiante o integrante | Responsabilidades iniciales |
|---|---|
| [Integrante 1] | Arquitectura, API HTTP/REST, modelo de datos |
| [Integrante 2] | Autenticación/autorización, canal WebSocket |
| [Integrante 3] | Integración de mapas, notificaciones por correo, evidencia fotográfica, pruebas |
