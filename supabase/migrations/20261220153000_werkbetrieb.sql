-- Only checkpointed production routes are processed. The server never runs player code.
create function vszs_private.production(payload jsonb, elapsed int) returns jsonb
language plpgsql set search_path='' as $$
declare
 rows32 jsonb:=payload#>'{world,buildings}'; r jsonb; src jsonb; dst jsonb;
 i int; j int; amount int; stock int; channel text; product text; ingredient record;
 duration float8; seconds float8; due int;
begin
 if elapsed<1 or jsonb_typeof(rows32)<>'array' or jsonb_array_length(rows32)>5000 then return payload; end if;
 for r in select value from jsonb_array_elements(payload->'routes') limit 256 loop
   i:=(r->>'src')::int; j:=(r->>'dst')::int; product:=r->>'out';
   if i=j or i<0 or j<0 or (rows32->i) is null or (rows32->j) is null or product !~ '^[a-z0-9_]{1,40}$' then continue; end if;
   src:=rows32->i; dst:=rows32->j;
   channel:=case when (r->>'box')::boolean then 'store' else 'buf' end;
   if src->>'broken'='true' or dst->>'broken'='true' then continue; end if;
   duration:=greatest(1,least(600,(r->>'period')::float8));
   seconds:=least(120,elapsed)+coalesce((src->>'timer')::float8,0);
   due:=floor(seconds/duration)::int;
   stock:=coalesce((dst#>>array[channel,product])::int,0);
   amount:=least(due,least(500,(r->>'limit')::int)-stock);
   if amount<=0 and due>0 then continue; end if;
   for ingredient in select * from jsonb_each_text(r->'input') loop
     amount:=least(amount,coalesce((src#>>array['buf',ingredient.key])::int,0)/greatest(1,ingredient.value::int));
   end loop;
   if amount<=0 and due>0 then continue; end if;
   if amount>0 then
     for ingredient in select * from jsonb_each_text(r->'input') loop
       src:=jsonb_set(src,array['buf',ingredient.key],to_jsonb((src#>>array['buf',ingredient.key])::int-amount*ingredient.value::int));
     end loop;
     dst:=jsonb_set(dst,array[channel,product],to_jsonb(stock+amount));
     rows32:=jsonb_set(rows32,array[j::text],dst);
   end if;
   src:=jsonb_set(src,'{timer}',to_jsonb(case when amount=due then seconds-duration*amount else 0 end));
   rows32:=jsonb_set(rows32,array[i::text],src);
 end loop;
 return jsonb_set(payload,'{world,buildings}',rows32);
end $$;

create function vszs_private.run_factories() returns void language plpgsql set search_path='' as $$
declare room record; elapsed int; data32 jsonb;
begin
 for room in select code,data,saved_at from vszs_private.rooms
   where until_at<=now() and jsonb_typeof(data->'routes')='array' and data->'routes'<>'[]'
     and data->>'batchDone' is null
   order by random() limit 16 for update skip locked loop
   begin
     elapsed:=floor(extract(epoch from now()-room.saved_at))::int-coalesce((room.data->>'batchAge')::int,0);
     if elapsed<1 then continue;end if;
     data32:=vszs_private.production(room.data,elapsed);
     if data32=room.data then data32:=data32||'{"batchDone":true}'::jsonb; end if;
     update vszs_private.rooms set data=data32||jsonb_build_object('batchAge',floor(extract(epoch from now()-room.saved_at))::int) where code=room.code;
   exception when others then
     update vszs_private.rooms set data=data||'{"batchDone":true}'::jsonb where code=room.code;
   end;
 end loop;
end $$;
revoke all on function vszs_private.production(jsonb,int),vszs_private.run_factories() from public,anon,authenticated;
select cron.schedule('vszs-factories','* * * * *','select vszs_private.run_factories()');
