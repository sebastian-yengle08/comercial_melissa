-- El taco 552 es el Kuka x5: su foto ya estaba publicada, sin producto asignado.
update public.productos
set foto_url = '/fotos/tacokukax5.jpeg'
where slug = 'taco-552' and foto_url is null;
