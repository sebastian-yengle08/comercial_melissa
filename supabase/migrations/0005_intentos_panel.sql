-- Intentos fallidos de entrada al panel. Antes se contaban en la memoria de cada instancia del servidor,
-- y en Vercel hay muchas instancias de vida corta: quien adivina la clave casi nunca topaba con el límite.
-- Aquí se cuentan en un solo lugar. No se guarda la dirección IP, solo una huella (hash) de ella.
-- Se ejecuta después de 0004_permisos_servicio.sql.

create table if not exists public.panel_fallos (
  id      bigint generated always as identity primary key,
  quien   text not null check (char_length(quien) between 1 and 64),
  creado  timestamptz not null default now()
);

create index if not exists panel_fallos_quien_idx on public.panel_fallos (quien, creado desc);
create index if not exists panel_fallos_creado_idx on public.panel_fallos (creado);

alter table public.panel_fallos enable row level security;
revoke all on public.panel_fallos from anon, authenticated;
grant all on public.panel_fallos to service_role;
grant all on sequence public.panel_fallos_id_seq to service_role;
