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

grant usage, select on all sequences in schema public to authenticated;
