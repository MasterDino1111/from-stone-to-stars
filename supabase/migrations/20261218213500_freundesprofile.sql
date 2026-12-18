-- Requires v1_1_freunde_markt. Keep maps, presence and join codes private.
alter policy "Profile lesen" on public.spieler
  using (user_id=auth.uid() or public.sind_freunde(user_id,auth.uid()));
revoke update on public.freunde, public.post from public, anon, authenticated;
grant update(ok) on public.freunde to authenticated;
grant update(gelesen) on public.post to authenticated;
create or replace function public.spiel_rangliste()
 returns table(user_id uuid,name text,stats jsonb,looks jsonb)
 language sql stable security definer set search_path=''
 as $$select s.user_id,s.name,s.stats,s.looks from public.spieler s where auth.uid() is not null$$;
create or replace function public.spiel_kontakte(p_code text default null)
 returns table(user_id uuid,name text,code text,looks jsonb)
 language sql stable security definer set search_path=''
 as $$select s.user_id,s.name,s.code,s.looks from public.spieler s where auth.uid() is not null and
 (s.code=p_code or (p_code is null and exists (select 1 from public.freunde f where
 (f.a=auth.uid() and f.b=s.user_id) or (f.b=auth.uid() and f.a=s.user_id))))$$;
revoke all on function public.spiel_rangliste(),public.spiel_kontakte(text) from public,anon;
grant execute on function public.spiel_rangliste(),public.spiel_kontakte(text) to authenticated;
