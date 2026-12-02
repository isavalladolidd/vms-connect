-- documentation: docs/backend/database.md
-- Datos sintéticos de demostración (propuesta-proyecto-vms.md, sección 9).
-- Son los mismos que antes vivían en memoria en OperationsService.

insert into public.zones (id, code, name, region, center_lat, center_lng, radius_km, description) values
  ('zone-costa', 'ZN-OAX-COSTA', 'Costa Oaxaqueña (Puerto Escondido · Huatulco)', 'Costa, Oaxaca', 15.8719, -97.0767, 45,
   'Cobertura de enlaces troncales de microondas, hoteles, comercios y localidades rurales costeras.'),
  ('zone-valles', 'ZN-OAX-VALLES', 'Valles Centrales (Oaxaca de Juárez · Tlacolula)', 'Valles Centrales, Oaxaca', 17.0732, -96.7266, 38,
   'Nodos corporativos, dependencias gubernamentales, servidores Linux/BSD y cuartos de datos.'),
  ('zone-sierra', 'ZN-OAX-SIERRA', 'Sierra Sur y Mixteca Rural (Miahuatlán · Juxtlahuaca)', 'Sierra Sur / Mixteca, Oaxaca', 16.3275, -96.5956, 55,
   'Enlaces inalámbricos de largo alcance punto a multipunto para comunidades rurales.')
on conflict (id) do nothing;

insert into public.technicians (id, name, email, role, specialty) values
  ('tech-01', 'Ing. Federico Villadolid', 'federico.noc@vmicrosistemas.mx', 'employee', 'Microondas PtP/PtMP, Ruteo BGP y Servidores FreeBSD/Linux'),
  ('tech-02', 'Ing. Diego Gálvez', 'diego.redes@vmicrosistemas.mx', 'employee', 'Fibra Óptica, Racks, Switches L3 y Seguridad'),
  ('tech-03', 'Ing. Isabel Valladolid', 'isabel.telecom@vmicrosistemas.mx', 'employee', 'Torres Rurales, Enlaces Inalámbricos y Telemetría Python')
on conflict (id) do nothing;

insert into public.technician_zones (technician_id, zone_id) values
  ('tech-01', 'zone-costa'), ('tech-01', 'zone-valles'),
  ('tech-02', 'zone-valles'),
  ('tech-03', 'zone-sierra'), ('tech-03', 'zone-costa')
on conflict do nothing;

insert into public.clients (id, name, company, email, phone, zone_id, service_plan, status, created_at) overriding system value values
  (1, 'Alicia Díaz', 'DVT Telecomunicaciones', 'alicia.diaz@dvt.mx', '+52 954 118 2400', 'zone-costa', 'Enlace Inalámbrico PtMP + Soporte NOC', 'ACTIVO', '2025-04-12T10:00:00Z'),
  (2, 'Jesús Pérez', 'PEMEX / Nodo Operativo', 'jesus.perez@pemex.gob.mx', '+52 951 204 8810', 'zone-valles', 'Cuarto de Datos Cat6A + Firewall OpenBSD', 'ACTIVO', '2024-11-03T09:30:00Z'),
  (3, 'Dirección de Tecnologías', 'Gobierno de Oaxaca', 'enlaces.ti@oaxaca.gob.mx', '+52 951 501 5000', 'zone-valles', 'Dorsal Fibra 10G + Microondas de Respaldo', 'ACTIVO', '2023-08-20T14:00:00Z'),
  (4, 'Coordinación Regional', 'VIGS Operaciones', 'operaciones@vigs.mx', '+52 951 312 4590', 'zone-sierra', 'Torre Enlace Largo Alcance Miahuatlán', 'MANTENIMIENTO', '2025-01-15T11:20:00Z'),
  (5, 'Gerencia de Operaciones', 'RMO Comunicaciones', 'noc@rmocomunicaciones.mx', '+52 954 559 9291', 'zone-costa', 'Troncal Microondas 5.8 GHz Cerro Vigía', 'ACTIVO', '2022-06-01T08:00:00Z')
on conflict (id) do nothing;
select setval(pg_get_serial_sequence('public.clients', 'id'), greatest((select max(id) from public.clients), 1));

insert into public.links (id, code, name, type, zone_id, client_id, lat, lng, status, frequency, throughput_mbps, latency_ms, updated_at) values
  ('link-rmo-01', 'TORRE-PE-NORTE', 'Torre Cerro Vigía · Puerto Escondido', 'TORRE_MICROONDAS', 'zone-costa', 5, 15.8845, -97.0682, 'OPERATIVO', '5.8 GHz PtP', 480, 4.2, '2026-11-28T12:00:00Z'),
  ('link-rmo-02', 'ENLACE-MAZUNTE-RURAL', 'Repetidor Rural Santa María Tonameca', 'NODO_RURAL', 'zone-costa', 1, 15.7458, -96.5541, 'DEGRADADO', '5.4 GHz PtMP', 145, 18.7, '2026-11-28T13:15:00Z'),
  ('link-oax-01', 'NODO-GOB-CENTRO', 'Dorsal Fibra y Microondas Ciudad Administrativa', 'FIBRA_SWITCH_L3', 'zone-valles', 3, 17.0588, -96.6254, 'OPERATIVO', '10G SFP+ / Respaldo 11 GHz', 950, 1.8, '2026-11-28T11:30:00Z'),
  ('link-oax-02', 'RACK-PEMEX-SALINA', 'Cuarto de Telecomunicaciones y Firewall Perimetral', 'RACK_SERVIDOR', 'zone-valles', 2, 17.0812, -96.7435, 'OPERATIVO', 'LAN Cat6A + Firewall OpenBSD', 990, 1.1, '2026-11-28T10:45:00Z'),
  ('link-sierra-01', 'TORRE-SIERRA-SUR', 'Torre Enlace Largo Alcance Miahuatlán', 'TORRE_MICROONDAS', 'zone-sierra', 4, 16.3312, -96.5918, 'MANTENIMIENTO', '5.8 GHz Mimo 4x4', 210, 11.4, '2026-11-28T13:40:00Z')
on conflict (id) do nothing;

insert into public.tickets (id, title, description, category, priority, status, zone_id, link_id, client_id, client_email, client_name,
                            assigned_tech_id, lat, lng, resolution_notes, rating_score, rating_comment, rated_at, rated_by, created_at)
overriding system value values
  (1001, 'Intermitencia por lluvia intensa en enlace rural Tonameca',
   'Se observa pérdida de paquetes del 12% y aumento de latencia en el sector sur del repetidor tras tormenta tropical.',
   'ENLACE_MICROONDAS', 'ALTA', 'EN PROCESO', 'zone-costa', 'link-rmo-02', 1, 'alicia.diaz@dvt.mx', 'Alicia Díaz (DVT)',
   'tech-01', 15.7458, -96.5541, 'Ajustando potencia de transmisión y canal libre de interferencia DFS.',
   null, null, null, null, '2026-11-28T12:30:00Z'),
  (1002, 'Actualización de reglas PF en firewall OpenBSD y peinado de rack',
   'Solicitud para habilitar túnel VPN WireGuard entre sucursal Oaxaca y centro de datos, más certificación de 8 nodos Cat6A.',
   'SERVIDORES_LINUX_BSD', 'MEDIA', 'RESUELTO', 'zone-valles', 'link-oax-02', 2, 'jesus.perez@pemex.gob.mx', 'Jesús Pérez',
   'tech-02', 17.0812, -96.7435, 'Túnel WireGuard activo y nodos certificados conforme a TIA/EIA-568.',
   5, 'Excelente respuesta, el túnel quedó estable y el rack impecable.', '2026-11-28T13:20:00Z', 'jesus.perez@pemex.gob.mx',
   '2026-11-27T15:00:00Z')
on conflict (id) do nothing;
select setval(pg_get_serial_sequence('public.tickets', 'id'), greatest((select max(id) from public.tickets), 1002));

insert into public.ticket_history (ticket_id, status, note, by_email, at)
select * from (values
  (1001::bigint, 'CREADO', 'Reporte registrado por cliente con captura de telemetría RF.', 'alicia.diaz@dvt.mx', '2026-11-28T12:30:00Z'::timestamptz),
  (1001, 'EN PROCESO', 'Asignado automáticamente por zona Costa a Ing. Federico Villadolid. Ajuste de modulación en curso.', 'federico.noc@vmicrosistemas.mx', '2026-11-28T12:50:00Z'),
  (1002, 'CREADO', 'Ticket creado desde portal de clientes.', 'jesus.perez@pemex.gob.mx', '2026-11-27T15:00:00Z'),
  (1002, 'EN PROCESO', 'Configurando reglas pf.conf y validando rutas BGP.', 'diego.redes@vmicrosistemas.mx', '2026-11-27T16:10:00Z'),
  (1002, 'RESUELTO', 'Túnel operativo con latencia de 1.1 ms y memoria técnica entregada.', 'diego.redes@vmicrosistemas.mx', '2026-11-28T11:00:00Z')
) as h(ticket_id, status, note, by_email, at)
where not exists (select 1 from public.ticket_history);
