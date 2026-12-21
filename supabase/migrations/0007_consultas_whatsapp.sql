-- Toques anónimos a los botones de WhatsApp del sitio (para el resumen "Consultas" del panel).
-- No guarda IP, nombre, número ni mensaje: solo cuándo, desde qué página y, si aplica, qué producto.
-- Se ejecuta después de 0006_negocio.sql.

create table if not exists public.consultas_whatsapp (
  id       uuid primary key default gen_random_uuid(),
  creado   timestamptz not null default now(),
  pagina   text not null check (pagina in ('inicio', 'catalogo', 'producto', 'armar', 'pedido', 'otra')),
  producto text check (producto is null or char_length(producto) between 1 and 80)
);

create index if not exists consultas_whatsapp_creado_idx on public.consultas_whatsapp (creado desc);

alter table public.consultas_whatsapp enable row level security;
revoke all on public.consultas_whatsapp from anon, authenticated;
grant all on public.consultas_whatsapp to service_role;
