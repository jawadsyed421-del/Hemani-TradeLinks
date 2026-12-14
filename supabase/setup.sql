-- Hemani Tradelinks — run this once in Supabase: SQL Editor -> New query -> paste -> Run

-- 1) The product catalog (one row holds the whole list of sections + products)
create table if not exists public.catalog (
  id          int primary key default 1 check (id = 1),
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

-- 2) A copy of the catalog every time the admin saves (for undo / safety)
create table if not exists public.catalog_backups (
  id          bigint generated always as identity primary key,
  data        jsonb not null,
  saved_at    timestamptz not null default now()
);

-- Lock both tables: only the website's server (service_role key) can read/write.
alter table public.catalog         enable row level security;
alter table public.catalog_backups enable row level security;

-- Give the website's server key (service_role) access. Newer Supabase projects don't do this automatically.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.catalog         to service_role;
grant select, insert, update, delete on public.catalog_backups to service_role;
grant usage, select on all sequences in schema public          to service_role;

-- 3) Public bucket for product photos uploaded from the admin page
insert into storage.buckets (id, name, public)
values ('product-photos', 'product-photos', true)
on conflict (id) do nothing;
