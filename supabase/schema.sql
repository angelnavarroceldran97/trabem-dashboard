-- Tabla del dashboard de marketing de Trabem (ejecutar en Supabase → SQL Editor)

create table if not exists public.dashboard_items (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now(),
  updated_by  text
);

-- Solo los usuarios con sesión iniciada pueden leer y escribir.
-- Los usuarios se crean a mano en Authentication → Users (desactiva el registro público).
alter table public.dashboard_items enable row level security;

drop policy if exists "equipo puede leer" on public.dashboard_items;
create policy "equipo puede leer" on public.dashboard_items
  for select to authenticated using (true);

drop policy if exists "equipo puede escribir" on public.dashboard_items;
create policy "equipo puede escribir" on public.dashboard_items
  for all to authenticated using (true) with check (true);

-- Tiempo real: publicar los cambios de la tabla y enviar la fila completa al borrar.
alter table public.dashboard_items replica identity full;
alter publication supabase_realtime add table public.dashboard_items;
