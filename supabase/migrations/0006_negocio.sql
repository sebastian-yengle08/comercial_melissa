-- Datos del negocio que la dueña edita desde el panel (teléfono de WhatsApp, dirección, mensaje y horario).
-- Una sola fila (id = 1). Si no existe, el sitio usa los valores que trae el código.
-- Se ejecuta después de 0005_intentos_panel.sql.

create table if not exists public.negocio (
  id              smallint primary key check (id = 1),
  telefono        text not null check (telefono ~ '^9[0-9]{8}$'),
  direccion       text not null check (char_length(direccion) between 8 and 140),
  mensaje_interes text not null check (char_length(mensaje_interes) between 10 and 300),
  horario         text not null default '' check (char_length(horario) <= 120),
  actualizado     timestamptz not null default now()
);

alter table public.negocio enable row level security;
revoke all on public.negocio from anon, authenticated;
grant all on public.negocio to service_role;
