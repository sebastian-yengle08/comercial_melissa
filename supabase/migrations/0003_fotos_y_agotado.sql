-- Fotos subidas desde el panel y "agotado" a mano.
-- La foto propia gana sobre la del catálogo del código; sin ella se usa la del catálogo.
-- Se ejecuta después de 0002_inventario.sql.

alter table public.producto_ajustes
  add column if not exists foto_url text check (foto_url is null or char_length(foto_url) <= 500);

alter table public.producto_ajustes
  add column if not exists agotado boolean not null default false;

-- Bucket público de lectura para las fotos. Solo el servidor (clave de servicio) escribe:
-- las fotos que se guardan ya vienen convertidas a WebP y reducidas, por eso el tope es bajo.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 3145728, array['image/webp'])
on conflict (id) do nothing;

-- Igual que antes, pero un producto marcado como agotado no se descuenta (devuelve false).
create or replace function public.descontar_stock(p_slug text, p_cantidad integer)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_stock integer;
  v_agotado boolean;
begin
  if p_cantidad is null or p_cantidad < 1 then
    return false;
  end if;
  select stock, agotado into v_stock, v_agotado from public.producto_ajustes where slug = p_slug for update;
  if not found then
    return true;
  end if;
  if v_agotado then
    return false;
  end if;
  if v_stock is null then
    return true;
  end if;
  if v_stock < p_cantidad then
    return false;
  end if;
  update public.producto_ajustes set stock = stock - p_cantidad where slug = p_slug;
  insert into public.stock_movimientos (slug, delta, motivo) values (p_slug, -p_cantidad, 'pedido');
  return true;
end;
$$;

revoke execute on function public.descontar_stock(text, integer) from public, anon, authenticated;
