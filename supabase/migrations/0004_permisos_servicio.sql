-- Los proyectos nuevos de Supabase ya no dan permisos por defecto sobre las tablas del esquema public.
-- El servidor entra con la clave de servicio (rol service_role), así que se le conceden aquí.
-- anon y authenticated siguen sin ningún permiso: el navegador nunca toca estas tablas.
-- Se ejecuta después de 0003_fotos_y_agotado.sql.

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on function public.descontar_stock(text, integer) to service_role;
