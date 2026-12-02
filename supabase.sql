create table if not exists public.threedee_store (
 id text primary key,
 payload jsonb not null,
 updated_at timestamptz not null default now()
);
alter table public.threedee_store enable row level security;
revoke all on public.threedee_store from anon, authenticated;
grant select, insert, update on public.threedee_store to service_role;
