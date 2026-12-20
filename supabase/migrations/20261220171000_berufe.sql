-- Server-side simulation for unoccupied rooms. No client can invoke the worker.
create or replace function vszs_private.city37(payload jsonb,elapsed int)
returns jsonb language plpgsql set search_path='' as $$
declare
 d jsonb:=payload#>'{journey,district}'; people jsonb; staff jsonb; plan jsonb; homes jsonb;
 cash numeric; sec float8; travel float8; months int; n int; i int; j int; step int;
 q jsonb; contract jsonb; price int; seats int; skill int; pay int; income int; capacity int; education int; active bool;
begin
 if d is null or elapsed<1 then return payload;end if;
 people:=coalesce(d->'people','[]');staff:=coalesce(d->'staff','[]');
 plan:=coalesce(d->'pay','[]');homes:=coalesce(d->'sites','[]');
 if jsonb_array_length(people)>42 or jsonb_array_length(staff)>32 or jsonb_array_length(plan)>32 or jsonb_array_length(homes)>64 then return payload;end if;
 travel:=coalesce((d->>'travel')::float8,0)+elapsed;
 for i in 0..jsonb_array_length(people)-1 loop
   q:=people->i;
   if jsonb_array_length(q->'route') not between 1 and 20 then continue;end if;
   step:=((q->>'step')::int+floor(travel/2)::int)%jsonb_array_length(q->'route');
   people:=jsonb_set(people,array[i::text],q||jsonb_build_object('step',step,'xyz',q->'route'->step));
 end loop;
 sec:=coalesce((d->>'seconds')::float8,0)+elapsed;
 months:=coalesce((d->>'months')::int,0);
 n:=least(288,floor(sec/300)::int);
 cash:=coalesce((payload->>'money')::numeric,0);
 for i in 1..n loop
   pay:=0;income:=0;capacity:=0;education:=0;
   for q in select value from jsonb_array_elements(plan) loop
     price:=(q->>'wage')::int;skill:=(q->>'skill')::int;seats:=(q->>'places')::int;
     if not coalesce(price between 1 and 28 and skill between 1 and 5 and seats between 0 and 6,false) then continue;end if;
     for j in 0..jsonb_array_length(staff)-1 loop
       contract:=staff->j;
       if contract->>'i'=q->>'i' then
         active:=seats>0 and cash>=price;
         if active then
           pay:=pay+price;cash:=cash-price;if (q->>'role')::int=0 then
             capacity:=capacity+seats;education:=education+skill*seats;
           else
             income:=income+greatest(0,least(30,(q->>'income')::int));
           end if;
           contract:=contract||jsonb_build_object('balance',coalesce((contract->>'balance')::numeric,0)+price);
         end if;
         staff:=jsonb_set(staff,array[j::text],contract||jsonb_build_object('active',active));
         exit;
       end if;
     end loop;
   end loop;
   cash:=cash+income;months:=months+1;
   d:=d||jsonb_build_object('places',capacity,'learning',education,'history',
     (jsonb_build_array(jsonb_build_object('month',months,'places',capacity,'learning',education,'total',pay,'income',income))||coalesce(d->'history','[]'))-12);
   for j in 0..jsonb_array_length(homes)-1 loop
     exit when education<=0;
     if homes->j->>'res' is not null then
       homes:=jsonb_set(homes,array[j::text,'education'],to_jsonb(least(100,coalesce((homes->j->>'education')::int,0)+least(5,education)*2)));
       education:=education-5;
     end if;
   end loop;
 end loop;
 d:=d||jsonb_build_object('people',people,'travel',travel-floor(travel/2)*2,'seconds',sec-300*n,'months',months,'staff',staff,'sites',homes);
 return jsonb_set(payload,'{journey,district}',d)||jsonb_build_object('money',cash);
end $$;
revoke all on function vszs_private.city37(jsonb,int) from public,anon,authenticated;
