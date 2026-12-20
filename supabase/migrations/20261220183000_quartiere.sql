-- Server-side simulation for unoccupied rooms. No client can invoke the worker.
create or replace function vszs_private.city37(payload jsonb,elapsed int)
returns jsonb language plpgsql set search_path='' as $$
declare
 d jsonb:=payload#>'{journey,district}'; people jsonb; staff jsonb; plan jsonb; homes jsonb;
 cash numeric; sec float8; travel float8; months int; n int; i int; j int; step int;
 q jsonb; contract jsonb; price int; seats int; skill int; pay int; income int; capacity int; education int; active bool;
 c jsonb:=d->'soc'; inv jsonb:=coalesce(payload->'inv','{}'); h jsonb; fams jsonb; f jsonb; jobs jsonb; job jsonb;
 tech jsonb; goods jsonb; lines jsonb; item jsonb; prices jsonb; sku text;
 rates jsonb:='{"nahrung":12,"holz":8,"stahl":38,"glas":25,"balken":55,"auto":3200}';
 startcash numeric; bal numeric; salary int; rent int; taxes int; sales int; fares int; expenses int; total int; grads int;
 science int; waste int; fund int; shops int; projects int; tax int; age int; damage int; amt int; food int; joy int;
 kids int; edu int; rival int; loan int; k int; married bool; research bool; uni bool;
 timer numeric; who int; filled int; towns jsonb; sales42 int; firm jsonb; profit int; titles text[]:=array['Lehrkraft','Arzt','Pflegefachkraft','Koch','Servicekraft','Verkäufer','Lagerist','Bibliothekar','Forscher','Mechaniker','Elektriker','Gärtner','Florist','Bäcker','Rezeptionist','Hauswart','Feuerwehrkraft','Postbote'];
begin
 if d is null or elapsed<1 then return payload;end if;
 people:=coalesce(d->'people','[]');staff:=coalesce(d->'staff','[]');
 plan:=coalesce(d->'pay','[]');homes:=coalesce(d->'sites','[]');
 if jsonb_array_length(people)>96 or jsonb_array_length(staff)>32 or jsonb_array_length(plan)>32 or jsonb_array_length(homes)>64 then return payload;end if;
 if jsonb_array_length(c->'products')>12 or jsonb_array_length(c->'lines')>8 then return payload;end if;
 for j in 0..jsonb_array_length(homes)-1 loop
   h:=homes->j;
   if h?'construction' then
     if (h->>'construction')::numeric<=elapsed then
       h:=(h-'construction')||jsonb_build_object('units',coalesce((h->>'units')::int,1)+coalesce((h->>'baseUnits')::int,1),'floors',least(11,coalesce((h->>'floors')::int,0)+1));
     else h:=h||jsonb_build_object('construction',(h->>'construction')::numeric-elapsed);end if;
     homes:=jsonb_set(homes,array[j::text],h);
   end if;
 end loop;
 -- Each signed-up property has its own countdown. No sale is accepted automatically.
 if c is not null then
   for j in 0..jsonb_array_length(homes)-1 loop
     h:=homes->j;
     if coalesce((h->>'listing')::int,0) not in (1,2) or (h->>'kind')::int<>0 or h->>'res' is not null or h?'bid' then continue;end if;
     fams:=coalesce(h->'families','[]');
     if jsonb_array_length(fams)>=least(64,coalesce((h->>'units')::int,1)) then continue;end if;
     timer:=coalesce((h->>'wait42')::numeric,30)-elapsed;
     if timer<=0 then
       select count(*) into filled from jsonb_array_elements(homes) o cross join lateral jsonb_array_elements(o->'families') t;
       if filled>=64 then exit;end if;
       select candidate into who from generate_series(0,9) candidate
         where not coalesce((d->'paid'->>candidate::text)::boolean,false)
         and not exists(select 1 from jsonb_array_elements(homes) o cross join lateral jsonb_array_elements(o->'families') t where (t->>'i')::int=candidate)
         and not exists(select 1 from jsonb_array_elements(homes) o where (o#>>'{bid,i}')::int=candidate)
         order by (h->'offer42'->>candidate)::int desc nulls last,candidate limit 1;
       if (h->>'listing')::int=2 then
         if who is not null and jsonb_array_length(fams)=0 then
           h:=h||jsonb_build_object('bid',jsonb_build_object('i',who,'amount',floor(coalesce((h->'offer42'->>who)::int,0)*.9),'round',0));
         end if;
       else
         if who is null then
           who:=greatest(10,coalesce((c->>'next42')::int,9)+1);
           c:=c||jsonb_build_object('next42',who);
         end if;
         amt:=least(800,greatest(1,coalesce((h->'rents42'->>who)::int,(h->>'ask')::int,100)));
         f:=jsonb_build_object('i',who,'age',20+who%10*3,'joy',70,'food',3,'partner',false,'kids',0,'cash',3800+who%9*350,
             'education',0,'skill',1,'relation',50,'taste',who%4,'auto',true,'rent',amt,'moved',d->'months',
             'region',(array['Fjord','Osttal','Sonnenküste','Hochland'])[1+who%4]);
         h:=h||jsonb_build_object('families',fams||jsonb_build_array(f));
         c:=c||jsonb_build_object('arrivals',coalesce((c->>'arrivals')::int,0)+1);
       end if;
       timer:=30;
     end if;
     homes:=jsonb_set(homes,array[j::text],h||jsonb_build_object('wait42',timer,'visit42',timer<=15));
   end loop;
   d:=d||jsonb_build_object('soc',c);
 end if;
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
   jobs:='[]';research:=false;uni:=false;pay:=0;income:=0;capacity:=0;education:=0;
   for q in select value from jsonb_array_elements(plan) loop
     price:=(q->>'wage')::int;skill:=(q->>'skill')::int;seats:=(q->>'places')::int;
     if not coalesce(price between 1 and 62 and skill between 1 and 5 and seats between 0 and 6,false) then continue;end if;
     for j in 0..jsonb_array_length(staff)-1 loop
       contract:=staff->j;
       if contract->>'i'=q->>'i' then
         active:=seats>0 and cash>=price;
         if active then
           jobs:=jobs||jsonb_build_array(jsonb_build_object('id',contract->'id','wage',price,'title',titles[1+(q->>'role')::int]));
           if (q->>'role')::int=8 then research:=true;end if;
           if (q->>'role')::int in (7,8) then uni:=true;end if;
           contract:=contract||jsonb_build_object('xp',coalesce((contract->>'xp')::int,0)+1);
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
   if c is not null then
     startcash:=cash; rent:=0; taxes:=0; sales:=0; fares:=0; expenses:=0; total:=0; grads:=0;
     science:=coalesce((c->>'science')::int,0);tech:=coalesce(c->'tech','[]');
     waste:=coalesce((c->>'waste')::int,0);
     fund:=coalesce((c#>>'{civic,fund}')::int,0);
     shops:=coalesce((c#>>'{civic,shops}')::int,0);
     projects:=coalesce((c#>>'{civic,projects}')::int,0);
     goods:=coalesce(c->'products','[]');lines:=coalesce(c->'lines','[]');
     tax:=least(25,greatest(0,(c->>'tax')::int));
     for j in 0..jsonb_array_length(homes)-1 loop
       h:=homes->j; fams:='[]'; age:=coalesce((h->>'age')::int,0)+1;
       damage:=coalesce((h->>'damage')::int,0)+1;
       if (h->>'insured')::bool and cash>=12 then
         cash:=cash-12;expenses:=expenses+12;
       elsif (h->>'pollution')::numeric>45 then damage:=damage+2;
       end if;
       if jsonb_array_length(coalesce(h->'families','[]'))>64 then return payload;end if;
       for f in select value from jsonb_array_elements(h->'families') loop
         job:=jobs->total;
         salary:=case when job is null then 140 else 234+(job->>'wage')::int end
           +case when total>=shops then 0 when (f->>'degree')::bool then 420 else 300 end;
         total:=total+1;
         bal:=(f->>'cash')::numeric+salary-salary*tax/100;
         taxes:=taxes+salary*tax/100;
         if not coalesce((f->>'owner')::bool,false) then
           amt:=least(880,greatest(0,(f->>'rent')::int));
           if bal<amt then continue;end if;
           bal:=bal-amt;rent:=rent+amt;
         end if;
         food:=greatest(0,(f->>'food')::int-1);joy:=coalesce((f->>'joy')::int,70);
         for k in 0..jsonb_array_length(goods)-1 loop
           item:=goods->k;sku:=item->>'k';
           if (item->>'count')::int<=0 or sku='auto' and f->>'car' is not null or sku='nahrung' and food>1
             or sku='balken' and (f->>'decor')::int>=4 or (item->>'factor')::int=120 and joy<70 then continue;end if;
           amt:=round(round((rates->>sku)::numeric*coalesce((c->'prices'->>sku)::numeric,1))*(item->>'factor')::int/100);
           if amt is null or amt<1 or amt>9600 or bal<amt then continue;end if;
           bal:=bal-amt;sales:=sales+amt;
           goods:=jsonb_set(goods,array[k::text,'count'],to_jsonb((item->>'count')::int-1));
           if sku='nahrung' then food:=food+3;
           elsif sku='auto' then f:=f||jsonb_build_object('car',item->>'name','design',item->'design');
           else f:=f||jsonb_build_object('decor',coalesce((f->>'decor')::int,0)+1);end if;
           exit;
         end loop;
         if food=0 and bal>=15 then food:=2;bal:=bal-15;end if;
         joy:=least(100,greatest(0,joy+case when job is not null or total<=shops then 4 else -4 end
           +case when food>0 then 2 else -20 end+case when (h->>'garden')::bool then 6 else 0 end
           -damage/10-tax/6-case when waste>20 then 6 else 0 end));
         if joy<20 and not coalesce((f->>'owner')::bool,false) then continue;end if;
         married:=coalesce((f->>'partner')::bool,false) or (age>=3 and joy>=75);
         kids:=case when married and age>=5 and joy>=70 then 1 else coalesce((f->>'kids')::int,0) end;
         edu:=coalesce((f->>'education')::int,0);
         if kids>0 and (capacity>=total or shops>=total) then
           edu:=least(100,edu+greatest(5,round(5.0*(d->>'learning')::int/greatest(1,capacity))::int));
           if edu=100 and (uni or projects>=2) then
             f:=f||'{"degree":true,"skill":2}';science:=science+10;
           end if;
         end if;
         if (f->>'degree')::bool then grads:=grads+1;end if;
         if married and joy<36 then married:=false;end if;
         if (months+3*(f->>'i')::int)%31=0 then f:=f||'{"sick":true}';end if;
         if (f->>'sick')::bool then
           amt:=case when (f->>'insured')::bool then 5 else 45 end;
           if (c->>'policy')::int=2 or (months+3*(f->>'i')::int)%31>=3 then f:=f||'{"sick":false}';
           elsif bal>=amt and exists(select 1 from jsonb_array_elements(jobs) t where t->>'title'='Arzt') then
             bal:=bal-amt;f:=f||'{"sick":false}';
           else joy:=greatest(0,joy-5);end if;
         end if;
         if (f->>'insured')::bool and bal>=4 then bal:=bal-4;end if;
         if (f->>'age')::numeric>=65 then bal:=bal+125;end if;
         if (f->>'age')::numeric>=82 then
           f:=f||jsonb_build_object('age',22,'generation',coalesce((f->>'generation')::int,1)+1,'childMonths',0,'degree',false);
           married:=false;kids:=0;edu:=0;
         end if;
         if kids>0 then f:=f||jsonb_build_object('childMonths',coalesce((f->>'childMonths')::int,0)+1);end if;
         if (months+(f->>'i')::int)%6=0 and bal>=120 and coalesce((f->>'decor')::int,0)<4 then f:=f||'{"order":"Regal"}';end if;
         if (c->>'policy')::int=0 and not coalesce((f->>'owner')::bool,false) then bal:=bal+15;end if;
         if (c->>'policy')::int=1 and kids>0 then edu:=least(100,edu+2);end if;
         waste:=waste+1+kids;
         fams:=fams||jsonb_build_array(f||jsonb_build_object('cash',bal,'age',(f->>'age')::numeric+1.0/12,
           'work',job->'id','job',case when job is not null then job->>'title' when shops>=total then 'Familienbetrieb' end,
           'partner',married,'kids',kids,'food',food,'joy',joy,'education',edu));
       end loop;
       if h?'firm' then
         firm:=h->'firm';
         select count(*) into filled from jsonb_array_elements(jobs) t where t->>'id'=h->>'id';
         profit:=least(filled,jsonb_array_length(homes))*(case when months%36>=32 then 2 else 25 end)-14-2*coalesce((c->>'rival')::int,0);
         sales42:=(firm->>'fund')::int+profit;
         if sales42<=0 then h:=h-'firm';
         else
           cash:=cash+greatest(0,sales42-500);
           h:=h||jsonb_build_object('firm',firm||jsonb_build_object('fund',least(500,sales42),'profit',profit));
           sku:=case when (h->>'kind')::int=6 then 'balken' else 'nahrung' end;
           if (firm->>'supply')::bool and filled>0 and (inv->>sku)::int>=5 and jsonb_array_length(goods)<12 and not exists(
              select 1 from jsonb_array_elements(goods) p where p->>'shop'=h->>'id' and (p->>'count')::int>0) then
             inv:=inv||jsonb_build_object(sku,(inv->>sku)::int-5);
             goods:=goods||jsonb_build_array(jsonb_build_object('shop',h->'id','count',5,'factor',100,'name',firm->>'name','k',sku));
           end if;
         end if;
       end if;
       h:=h||jsonb_build_object('age',age,'damage',least(90,damage));
       if h?'families' then h:=h||jsonb_build_object('families',fams);end if;
       homes:=jsonb_set(homes,array[j::text],h);
     end loop;
     if total>0 and months%12=0 then
       who:=coalesce((c->>'vote')::int,months/12%3);
       c:=c||jsonb_build_object('policy',who,'mayor',(array['Alva Frei','Milan Kern','Sina Graf'])[1+who]);
     end if;
     towns:=coalesce(c->'towns','[]');
     if total>=2 and months%6=0 and jsonb_array_length(towns)<4 then
       towns:=towns||jsonb_build_array(jsonb_build_object('name',(array['Fjord','Osttal','Sonnenküste','Hochland'])[1+jsonb_array_length(towns)],'people',3,'stock',2));
     end if;
     for j in 0..least(3,jsonb_array_length(towns)-1) loop
       towns:=jsonb_set(towns,array[j::text],towns->j||jsonb_build_object('stock',least(24,(towns->j->>'stock')::int+1),'people',(towns->j->>'people')::int+case when months%3=0 then 1 else 0 end));
     end loop;
     c:=c||jsonb_build_object('towns',towns,'crisis',months%36>=32,'inflation',case when months%36>=32 then -14 else least(24,months/3%12+total) end);
     fund:=fund+total*24+shops*18+grads*12;
     if fund>=90 and shops<total then fund:=fund-90;shops:=shops+1;end if;
     for j in 0..jsonb_array_length(homes)-1 loop
       h:=homes->j;
       if fund>=60 and (h->>'damage')::int>=12 and jsonb_array_length(h->'families')>0 then
         fund:=fund-60;projects:=projects+1;
         homes:=jsonb_set(homes,array[j::text,'damage'],to_jsonb((h->>'damage')::int-12));
       end if;
     end loop;
     if fund>=180 and shops>0 then fund:=fund-180;projects:=projects+1;science:=science+5;end if;
     if research then science:=science+5;end if;
     if science>=30 and jsonb_array_length(tech)<3 then
       tech:=tech||jsonb_build_array((array['Kreislaufwirtschaft','Präzisionsfertigung','Orbitallogistik'])[1+jsonb_array_length(tech)]);
       science:=science-30;
     end if;
     if jsonb_array_length(tech)>0 then
       inv:=inv||jsonb_build_object('holz',coalesce((inv->>'holz')::int,0)+waste/5);waste:=waste%5;
     end if;
     if jsonb_array_length(tech)>=3 then
       science:=0;inv:=inv||jsonb_build_object('chip',coalesce((inv->>'chip')::int,0)+1);
     end if;
     for k in 0..jsonb_array_length(lines)-1 loop
       item:=lines->k;j:=(item->>'type')::int+1;
       amt:=case when (item->>'blocked')::bool then 0 else least(total+jsonb_array_length(jobs),(array[8,20,40])[j]) end;
       fares:=fares+amt*(array[4,8,14])[j];
       lines:=jsonb_set(lines,array[k::text,'passengers'],to_jsonb(amt));
     end loop;
     select coalesce(jsonb_agg(value),'[]') into goods from jsonb_array_elements(goods) where (value->>'count')::int>0;
     rival:=coalesce((c->>'rival')::int,0);
     if total>=2 and months%3=0 then rival:=least(4,rival+1);end if;
     prices:='{}';
     for sku in select jsonb_object_keys(rates) loop
       select coalesce(sum((value->>'count')::int),0) into amt from jsonb_array_elements(goods) where value->>'k'=sku;
       prices:=prices||jsonb_build_object(sku,least(2.5,greatest(.5,1+(c->>'inflation')::numeric/100+total*.08-amt*.035-rival*.05+sin(months+length(sku))*.06)));
     end loop;
     cash:=cash+rent+sales+taxes+fares;
     loan:=coalesce((c->>'loan')::int,0);amt:=least(300,loan,floor(cash));cash:=cash-amt;expenses:=expenses+amt;
     c:=c||jsonb_build_object('bank',floor(coalesce((c->>'bank')::numeric,0)*1.002),'loan',loan-amt,
       'products',goods,'lines',lines,'prices',prices,'rival',rival,'waste',waste,'science',science,'tech',tech,
       'quote',least(600,greatest(30,round((c->>'quote')::int*(1+sin(months*1.8)*.09)+total-rival))),
       'civic',jsonb_build_object('fund',least(5000,fund),'shops',shops,'projects',projects,'graduates',grads),
       'income',cash-startcash,'ledger',jsonb_build_object('rent',rent,'sales',sales,'tax',taxes,'fares',fares,'expenses',expenses));
     d:=d||jsonb_build_object('soc',c);
   end if;
 end loop;
 if n>0 and c is not null then
   payload:=payload||jsonb_build_object('inv',inv);
 end if;
 d:=d||jsonb_build_object('people',people,'travel',travel-floor(travel/2)*2,'seconds',sec-300*n,'months',months,'staff',staff,'sites',homes);
 return jsonb_set(payload,'{journey,district}',d)||jsonb_build_object('money',cash);
end $$;
revoke all on function vszs_private.city37(jsonb,int) from public,anon,authenticated;
