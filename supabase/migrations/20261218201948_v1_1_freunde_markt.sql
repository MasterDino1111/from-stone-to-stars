-- Spielerprofile: Name, Freundescode, Statistik für Bestenlisten, Kartenvorschau, aktueller Co-op-Raum
create table if not exists public.spieler (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  name text not null default 'Astronaut' check (char_length(name) between 1 and 24),
  code text not null unique check (code ~ '^[A-Z0-9]{4}-[0-9]{4}$'),
  stats jsonb not null default '{}'::jsonb,
  looks jsonb not null default '{}'::jsonb,
  karte jsonb not null default '{}'::jsonb,
  raum text check (raum is null or char_length(raum) <= 8),
  ort text check (ort is null or char_length(ort) <= 40),
  gesehen timestamptz not null default now()
);
alter table public.spieler enable row level security;
create policy "Profile lesen" on public.spieler for select to authenticated using (true);
create policy "eigenes Profil anlegen" on public.spieler for insert to authenticated with check (auth.uid() = user_id);
create policy "eigenes Profil ändern" on public.spieler for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Freundschaften: a fragt b an, b nimmt an
create table if not exists public.freunde (
  a uuid not null references auth.users(id) on delete cascade,
  b uuid not null references auth.users(id) on delete cascade,
  ok boolean not null default false,
  erstellt timestamptz not null default now(),
  primary key (a, b),
  check (a <> b)
);
alter table public.freunde enable row level security;
create policy "eigene Freundschaften lesen" on public.freunde for select to authenticated using (auth.uid() = a or auth.uid() = b);
create policy "Anfrage senden" on public.freunde for insert to authenticated with check (auth.uid() = a and ok = false);
create policy "Anfrage annehmen" on public.freunde for update to authenticated using (auth.uid() = b) with check (auth.uid() = b);
create policy "Freundschaft beenden" on public.freunde for delete to authenticated using (auth.uid() = a or auth.uid() = b);

create or replace function public.sind_freunde(x uuid, y uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.freunde where ok and ((a = x and b = y) or (a = y and b = x)));
$$;

-- Post: Geschenke, Einladungen, Chat-Nachrichten, Markterlöse
create table if not exists public.post (
  id bigint generated always as identity primary key,
  von uuid references auth.users(id) on delete cascade default auth.uid(),
  an uuid not null references auth.users(id) on delete cascade,
  art text not null check (art in ('geschenk', 'einladung', 'chat', 'erloes')),
  data jsonb not null default '{}'::jsonb,
  gelesen boolean not null default false,
  erstellt timestamptz not null default now()
);
alter table public.post enable row level security;
create policy "eigene Post lesen" on public.post for select to authenticated using (auth.uid() = an or auth.uid() = von);
create policy "Post an Freunde senden" on public.post for insert to authenticated
  with check (auth.uid() = von and art in ('geschenk', 'einladung', 'chat') and public.sind_freunde(von, an));
create policy "Post als gelesen markieren" on public.post for update to authenticated using (auth.uid() = an) with check (auth.uid() = an);
create policy "Post löschen" on public.post for delete to authenticated using (auth.uid() = an);
create index if not exists post_an_idx on public.post (an, gelesen);

-- Handelsstation: Angebote aller Spieler
create table if not exists public.markt (
  id bigint generated always as identity primary key,
  verkaeufer uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null default 'Astronaut',
  item text not null check (item ~ '^[a-z]{2,16}$'),
  menge int not null check (menge between 1 and 999),
  preis int not null check (preis between 1 and 100000),
  verkauft boolean not null default false,
  kaeufer uuid references auth.users(id) on delete set null,
  erstellt timestamptz not null default now()
);
alter table public.markt enable row level security;
create policy "Angebote lesen" on public.markt for select to authenticated using (true);
create policy "eigenes Angebot einstellen" on public.markt for insert to authenticated with check (auth.uid() = verkaeufer and verkauft = false and kaeufer is null);
create policy "eigenes Angebot zurückziehen" on public.markt for delete to authenticated using (auth.uid() = verkaeufer and verkauft = false);
create index if not exists markt_offen_idx on public.markt (verkauft, erstellt desc);

-- Kauf: markiert das Angebot als verkauft und schickt dem Verkäufer den Erlös als Post
create or replace function public.markt_kaufen(p_id bigint) returns public.markt
language plpgsql security definer set search_path = public as $$
declare r public.markt;
begin
  update public.markt set verkauft = true, kaeufer = auth.uid()
    where id = p_id and not verkauft and verkaeufer <> auth.uid()
    returning * into r;
  if r.id is null then raise exception 'Angebot nicht mehr verfügbar'; end if;
  insert into public.post (von, an, art, data) values (auth.uid(), r.verkaeufer, 'erloes', jsonb_build_object('item', r.item, 'menge', r.menge, 'preis', r.preis));
  return r;
end $$;
revoke all on function public.markt_kaufen(bigint) from public, anon;
grant execute on function public.markt_kaufen(bigint) to authenticated;
revoke all on function public.sind_freunde(uuid, uuid) from public, anon;
grant execute on function public.sind_freunde(uuid, uuid) to authenticated;
