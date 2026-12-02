-- documentation: docs/backend/database.md
-- Permisos explícitos para la Data API. Algunos proyectos de Supabase no
-- exponen tablas nuevas a anon/authenticated sin GRANT; RLS sigue decidiendo
-- qué filas puede ver cada rol.

grant usage on schema public to anon, authenticated;

grant select on public.zones, public.technicians, public.technician_zones, public.links to anon;

grant select, insert, update, delete on
  public.zones, public.technicians, public.technician_zones, public.links,
  public.clients, public.tickets, public.ticket_history, public.ticket_evidence
to authenticated;

-- Solo las secuencias de nuestras tablas (no las de otras tablas del proyecto)
grant usage, select on sequence
  public.clients_id_seq, public.tickets_id_seq, public.ticket_history_id_seq
to authenticated;
