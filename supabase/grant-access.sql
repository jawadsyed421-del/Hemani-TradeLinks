-- Run this once if the admin says "permission denied" (code 42501).
grant usage on schema public to service_role;
grant select, insert, update, delete on public.catalog         to service_role;
grant select, insert, update, delete on public.catalog_backups to service_role;
grant usage, select on all sequences in schema public          to service_role;
