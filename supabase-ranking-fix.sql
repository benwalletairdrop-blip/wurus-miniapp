-- Correr en Supabase > SQL Editor > Run without RLS
-- Abre los permisos de la tabla ranking para que la API pueda leer/escribir
alter table ranking disable row level security;
grant all on table ranking to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
notify pgrst, 'reload schema';
