-- A room code grants collaborative access. Only one authenticated session can commit checkpoints.
create schema if not exists vszs_private;
revoke all on schema vszs_private from public, anon, authenticated;
create table vszs_private.rooms (
 code text primary key, creator uuid not null references auth.users on delete cascade,
 writer uuid not null, token uuid not null, until_at timestamptz not null,
 saved_at timestamptz not null default now(), data jsonb not null, towns jsonb not null default '{}',
 sim_until timestamptz not null default now()
);
create index rooms_by_creator on vszs_private.rooms(creator);
alter table vszs_private.rooms enable row level security;
revoke all on vszs_private.rooms from public, anon, authenticated;

-- The same two-minute supply cycle runs in the browser while a room is occupied.
create function vszs_private.advance(towns jsonb, game_time float8) returns jsonb
language plpgsql set search_path='' as $$
declare r record; n int; pop int; food int; stock int; due float8;
begin
 for r in select * from jsonb_each(towns) loop
   due := (r.value->>'next')::float8;
   if due > game_time then continue; end if;
   n := floor((game_time-due)/120)::int+1;
   due := due+120.0*n;
   pop := (r.value->>'people')::int;
   food := least(12,(r.value->>'food')::int);
   stock := (r.value->>'stock')::int;
   while n>0 and food>0 loop
     food:=food-1; n:=n-1; stock:=least(60,stock+pop); pop:=least(8,pop+1);
   end loop;
   towns:=jsonb_set(towns,array[r.key],jsonb_build_object('people',greatest(1,pop-n),'stock',stock,'food',food,'next',due));
 end loop;
 return towns;
end $$;

create function public.dauerwelt(op text, room text, ticket uuid, payload jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
<<rpc>>
declare u uuid:=auth.uid(); w vszs_private.rooms; t float8; towns jsonb;
begin
 if u is null or ticket is null then raise exception 'Anmeldung nötig'; end if;
 if op in ('create','save','release') then
   towns:=coalesce(payload#>'{journey,settlements}','{}'::jsonb);
   t:=(payload->>'time')::float8;
   if t is null or not (t between 0 and 1e10) or jsonb_typeof(payload#>'{world,buildings}') is distinct from 'array'
    or octet_length(payload::text)>3000000 or jsonb_typeof(towns)<>'object'
    or (select count(*) from jsonb_object_keys(towns))>24 then raise exception 'Welt ungültig oder zu gross'; end if;
   if exists(select from jsonb_each(towns) e where not coalesce(
     (e.value->>'people')::int between 1 and 8 and (e.value->>'food')::int between 0 and 12
     and (e.value->>'stock')::int between 0 and 60 and (e.value->>'next')::float8 between 0 and 1e11,false))
    then raise exception 'Siedlung ungültig'; end if;
   payload:=payload-'profile';
 end if;
 if op='create' then
   perform pg_advisory_xact_lock(hashtext(u::text));
   if (select count(*) from vszs_private.rooms where creator=u)>=5 then raise exception 'Maximal fünf Dauerwelten'; end if;
   room:=upper(left(replace(gen_random_uuid()::text,'-',''),24));
   insert into vszs_private.rooms(code,creator,writer,token,until_at,data,towns)
     values(room,u,u,ticket,now()+interval '32 seconds',payload,towns);
   return jsonb_build_object('code',room,'host',true);
 end if;
 select * into w from vszs_private.rooms where code=room for update;
 if not found then raise exception 'Code unbekannt'; end if;
 if op='join' then
   if w.until_at>now() then return '{"host":false}'::jsonb; end if;
   t:=(w.data->>'time')::float8+extract(epoch from now()-w.saved_at);
   towns:=vszs_private.advance(w.towns,t);
   update vszs_private.rooms set writer=u,token=ticket,until_at=now()+interval '32 seconds' where code=room;
   return jsonb_build_object('host',true,'data',jsonb_set(jsonb_set(w.data,'{time}',to_jsonb(t)),'{journey,settlements}',towns));
 end if;
 if op not in ('save','release') or w.writer<>u or w.token<>ticket or w.until_at<=now() then raise exception 'Schreibrecht abgelaufen'; end if;
 update vszs_private.rooms set saved_at=now(),data=payload,towns=rpc.towns,sim_until=now(),
  until_at=case when op='release' then now() else now()+interval '32 seconds' end where code=room;
 return '{"ok":true}'::jsonb;
end $$;
revoke execute on function public.dauerwelt(text,text,uuid,jsonb) from public,anon;
grant execute on function public.dauerwelt(text,text,uuid,jsonb) to authenticated;

create extension if not exists pg_cron;
select cron.schedule('vszs-settlements','*/2 * * * *',$job$
 update vszs_private.rooms set
   towns=vszs_private.advance(towns,(data->>'time')::float8+extract(epoch from now()-saved_at)), sim_until=now()
 where until_at<=now() and towns<>'{}'::jsonb and sim_until<saved_at+interval '44 minutes';
$job$);
