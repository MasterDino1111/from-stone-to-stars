export const policies=['Versorgung','Naturschutz','Industrie'];
export const stars=['Tau Ceti','Epsilon Eridani','Proxima Centauri'];
export const region180=s=>s.journey.region180??={events:[],towns:[],routes:[],reserve:0,shipments:0,law:0};
export function record180(r,msg){
 r.events.unshift(msg);r.events.length=Math.min(9,r.events.length);
}
export function month180(s,c,people){
 const r=region180(s);
 for(const f of people){
  f.birth180??={month:1+(f.i*7)%12,day:1+(f.i*11)%28};
  if(f.birth180.month===1+(c.months-1)%12)f.joy=Math.min(100,f.joy+3);
 }
 if(people.length&&(c.months%6===0||r.mayor==null)){
  const votes=[0,0,0];
  for(const f of people)votes[f.food<1?0:f.firm?2:f.trait%3]++;
  if(r.ballot!=null)votes[r.ballot]++;
  r.law=votes.indexOf(Math.max(...votes));r.votes=votes;delete r.ballot;
  const leader=people.slice().sort((a,b)=>(b.joy+(b.trait%3===r.law?20:0))-(a.joy+(a.trait%3===r.law?20:0)))[0];
  r.mayor=leader.i;record180(r,'Wahl · '+policies[r.law]+' gewinnt mit '+votes[r.law]+' Stimmen.');
 }
 if(r.law===0&&r.reserve){
  for(const f of people)if(r.reserve&&f.food<2){f.food++;r.reserve--;f.joy=Math.min(100,f.joy+2)}
 }
 const founders=people.filter(f=>f.firm?.fund>=1800);
 if(founders.length&&r.towns.length<6&&c.months%6===0){
  const owner=founders[0],name=['Hochwald','Silbersee','Lichttal','Morgenrot','Felsgrat','Südhafen'][r.towns.length];
  owner.firm.fund-=800;r.towns.push({name,pop:6,stock:0,founder:owner.i});
  record180(r,name+' gegründet · Familie '+owner.i);
 }
 for(const t of r.towns){t.pop=Math.min(500,t.pop+1);t.stock=Math.min(48,t.stock+Math.ceil(t.pop/16))}
 for(const route of r.routes){
  const base=s.journey.world50?.orbit?.[route.station]?.base80;
  if(!base?.ship||!base.crew||!base.rooms?.some(o=>o.k==='dock')||base.flight||base.pilot90)continue;
  if(route.left>0){
   route.left--;if(!route.left){
    const pay=140+route.star*65;s.money+=pay;r.shipments++;route.earned+=pay;
    record180(r,stars[route.star]+' · Lieferung bezahlt · +'+pay+' Taler');
   }
  }else if(base.stock?.[route.k]>=4&&s.inv.treibstoff>=2){
   base.stock[route.k]-=4;s.inv.treibstoff-=2;route.left=2+route.star;
   record180(r,'Fracht gestartet · '+stars[route.star]);
  }
 }
}
export function commission(s,station,star,k){
 const r=region180(s);
 if(!Number.isInteger(star)||!stars[star]||!['kobalt','ferrit','sporen','kristall','obsidian','gold','mondstein'].includes(k))return false;
 const base=s.journey.world50?.orbit?.[station]?.base80;
 if(!base?.ship||!base.crew||!base.rooms?.some(o=>o.k==='dock')||r.routes.some(o=>o.station===station))return false;
 r.routes.push({station,star,k,left:0,earned:0});return true;
}
export function regionalTick(s,w,dt,notify){
 const r=region180(s),c=s.journey.world50?.six;
 w.next180=(w.next180||0)-dt;if(w.next180>0)return;
 w.next180=2;
 const incident=c?.left>0&&c.hazards;
 if(c?.hazards&&c.temp<=0&&c.event==='Schneesturm'&&c.left>0)r.ice=Math.min(1,(r.ice||0)+.07);
 else if(c?.temp>0)r.ice=Math.max(0,(r.ice||0)-.025);
 if(incident&&!w.incident180){
  if(['Orkan','Tornado','Hagelsturm','Schneesturm'].includes(c.event)){
   const pole=w.buildings.find(b=>b.def.relay&&!b.broken&&!b.paused);
   if(pole){pole.broken=true;w._net=null;notify(pole,true);record180(r,c.event+' · '+pole.def.name+' ausgefallen.')}
  }
  if(['Erdbeben','Seebeben'].includes(c.event)){
   const dam=w.buildings.find(b=>b.type==='damm'&&!b.broken);
   if(dam){
    dam.broken=true;w.rebuildReservoirs();notify(dam,true);
    r.wave={x:dam.x+1,z:dam.z+1,y:dam.y,radius:0};record180(r,'Dammbruch · die Flut breitet sich aus.');
   }
   const site=s.journey.district?.sites.find(b=>b.floors>0);
   if(site)site.damage=Math.min(90,(site.damage||0)+8);
  }
 }
 w.incident180=!!incident;
 if(r.wave&&(r.wave.radius+=2)>28)delete r.wave;
 let offline=0,hot=0;
 const broken=[];
 for(const b of w.buildings){
  const range=r.wave?Math.hypot(b.x-r.wave.x,b.z-r.wave.z):Infinity;
  b.wave180=!!r.wave&&range<=r.wave.radius&&range>r.wave.radius-10&&b.y<r.wave.y+1.8;
  if(b.broken){broken.push(b);continue}
  if(c?.hazards&&b.type==='bruecke'){
   const load=b.item?1:0;
   b.stress180=Math.max(0,(b.stress180||0)+(b.wave180?6:load&&r.ice>.65?1:-1));
   if(b.stress180>18){b.broken=true;b.stress180=0;notify(b,true);record180(r,'Bandbrücke überlastet.');continue}
  }
  if(b.def.elec&&!b.paused&&!w.hasElec(b))offline++;
  if(!b.def.time||b.def.kind!=='crafter')continue;
  b.heat180=Math.max(0,(b.heat180||0)+(b.working?1+(c?.temp>32?.55:0):-2));
  if(b.heat180>=90&&c?.hazards){b.broken=true;b.heat180=0;notify(b,true);record180(r,b.def.name+' überhitzt.');continue}
  if(b.heat180>=70)hot++;
 }
 const town=s.journey.district?.soc;
 if(town)town.shortage180=Math.min(.55,offline*.055);
 w.factor180=r.law===2?1.1:1;w.green180=r.law===1?1.35:1;
 r.outage=offline;r.hot=hot;
 const target=broken.find(b=>b.def.relay)||broken[0];
 if(!target){delete r.repair;return}
 if(!r.repair||r.repair.id!==target.id)r.repair={id:target.id,left:22};
 if(!r.dispatch||!(s.inv.ersatzteil>=1)||!s.journey.district?.sites.some(b=>b.kind===6||b.kind===11))return;
 if((r.repair.left-=2)<=0){
  s.inv.ersatzteil--;target.broken=false;w._net=null;
  if(target.type==='damm')w.rebuildReservoirs();
  notify(target,false);record180(r,'Repariert · '+target.def.name);delete r.repair;
 }
}
