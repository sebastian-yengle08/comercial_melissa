-- Fotos de las falsas Plastitak (A-50 y A-70). Ejecutar solo después de publicar los archivos en el sitio.
update public.productos
set foto_url = '/fotos/falsa-sandalera-x5.jpeg', fotos_extra = '{/fotos/falsa-sandalera-x7.jpeg}'
where slug = 'falsa-plastitak-sandalera' and foto_url is null;

update public.productos
set foto_url = '/fotos/falsa-cerrada-x5.jpeg', fotos_extra = '{/fotos/falsa-cerrada-x7.jpeg}'
where slug = 'falsa-plastitak-cerrada' and foto_url is null;

-- La línea Plastitak es la económica.
update public.productos set modelo = 'Plastitak sandalera económica'
where slug = 'falsa-plastitak-sandalera' and modelo = 'Plastitak sandalera';

update public.productos set modelo = 'Plastitak cerrada económica'
where slug = 'falsa-plastitak-cerrada' and modelo = 'Plastitak cerrada';
