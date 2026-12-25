-- Medidas con nombre propio (no todos los tacos van en base 4, 6 y 8). Aplicar ANTES de publicar el código que la lee.
alter table public.productos add column if not exists etiquetas_eje text[] not null default '{}';

update public.productos set valores_eje = '{1,2}', etiquetas_eje = '{27-29,30-31}'
where slug = 'taco-300-nina' and valores_eje = '{4,6,8}';
