-- Verificación en dos pasos del panel. Aplicar antes de activarla desde Seguridad.
-- Si ella pierde el teléfono y sus códigos de respaldo, se vacía esta tabla.
create table if not exists public.panel_2fa (
  id          smallint primary key check (id = 1),
  secreto     text not null,
  respaldos   text[] not null default '{}',
  ultimo_paso bigint not null default 0,
  activado    timestamptz not null default now()
);

alter table public.panel_2fa enable row level security;
revoke all on public.panel_2fa from anon, authenticated;
grant all on public.panel_2fa to service_role;
