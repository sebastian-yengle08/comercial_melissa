-- Registro de actividad del panel (se conserva 90 días). Sin direcciones IP.
create table if not exists public.panel_actividad (
  id      bigint generated always as identity primary key,
  creado  timestamptz not null default now(),
  texto   text not null,
  equipo  text not null
);
create index if not exists panel_actividad_creado_idx on public.panel_actividad (creado desc);

alter table public.panel_actividad enable row level security;
revoke all on public.panel_actividad from anon, authenticated;
grant all on public.panel_actividad to service_role;
