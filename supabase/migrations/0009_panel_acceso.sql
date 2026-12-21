-- Clave del panel elegida por la dueña. Una sola fila (id = 1) con la clave ya cifrada (scrypt con sal):
-- la clave en sí nunca se guarda. Si no hay fila, el panel acepta la clave PANEL_CLAVE del servidor.
-- Para volver a la clave del servidor (si ella olvida la suya), basta borrar la fila:  delete from public.panel_acceso;
-- Se ejecuta después de 0007_consultas_whatsapp.sql (el orden respecto a 0008 no importa).

create table if not exists public.panel_acceso (
  id          smallint primary key check (id = 1),
  clave_hash  text not null check (char_length(clave_hash) between 40 and 400),
  actualizado timestamptz not null default now()
);

alter table public.panel_acceso enable row level security;
revoke all on public.panel_acceso from anon, authenticated;
grant all on public.panel_acceso to service_role;
