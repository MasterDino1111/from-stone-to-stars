-- Only the Edge Function may issue and redeem a rescue code.
create table public.spielkonto_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  spielname text not null unique,
  digest text not null check (length(digest)=64)
);
alter table public.spielkonto_codes enable row level security;
revoke all on public.spielkonto_codes from public, anon, authenticated;
grant select, insert, update, delete on public.spielkonto_codes to service_role;
