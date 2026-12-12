-- Spielstände für "Vom Stein zu den Sternen"
create table if not exists public.spielstaende (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.spielstaende enable row level security;
create policy "eigener Spielstand lesen" on public.spielstaende for select using (auth.uid() = user_id);
create policy "eigenen Spielstand anlegen" on public.spielstaende for insert with check (auth.uid() = user_id);
create policy "eigenen Spielstand ändern" on public.spielstaende for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "eigenen Spielstand löschen" on public.spielstaende for delete using (auth.uid() = user_id);
