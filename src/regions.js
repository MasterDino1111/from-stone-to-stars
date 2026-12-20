const key=(x,z)=>Math.floor(x/32)+','+Math.floor(z/32);
const percent=x=>Math.min(100,Math.max(0,x));
const fresh=()=>({water:75,smog:0,fertility:85});
export function region(s,x,z){return s.journey.regions?.[key(x,z)]||fresh();}
export function updateRegions(w,s,dt,rain,winter){
 w.soilClock=(w.soilClock||0)+dt;
 if(w.soilClock<3)return;
 const elapsed=w.soilClock;w.soilClock=0;
 const cells=s.journey.regions??={},flows=new Map();
 for(const b of w.buildings){
   if(!['feld','brunnen','kanal','bewaesserung','glasofen','lehmofen','bronzeofen','garten','gewaechshaus'].includes(b.type)&&!b.def.input?.kohle)continue;
   const k=key(b.x,b.z);
   if(!flows.has(k))flows.set(k,{draw:0,ash:0,fields:[]});
   const f=flows.get(k);
   if(b.type==='feld')f.fields.push(b);
   if(b.paused||b.flooded||b.broken)continue;
   if(b.type==='feld'||b.type==='brunnen')f.draw+=.055;
   if(b.type==='kanal')f.draw-=.21;
   if(b.working&&b.def.input?.kohle)f.ash+=.32;
 }
 for(const o of s.journey.world50?.items||[])if(o.kind==='well'){
   const id=key(o.x,o.z);
   if(!flows.has(id))flows.set(id,{draw:0,ash:0,fields:[]});
 }
 for(const [k,f] of flows){
   const c=cells[k]??=fresh();
   const forestLoss=(s.journey.district?.soc?.climate||0)*.0015;
   c.water=percent(c.water+elapsed*((75-c.water)*.003+rain*.64+.02*winter-f.draw-forestLoss));
   c.smog=percent(c.smog+elapsed*(f.ash-.035-rain*.25-c.smog*.002));
   const used=f.fields.filter(b=>!b.paused&&!b.flooded&&!b.broken).length;
   c.fertility=percent((c.fertility??85)+elapsed*(used?-.012*used-.0002*c.smog:.14));
   for(const b of f.fields){
     const elevation=b.y||0;
     b.soilType=elevation<.5?'Sand':elevation>4?'Stein':'Lehm';
     b.soil=(b.soilType==='Lehm'?1:b.soilType==='Sand'?.92:.8)*(.65+.004*c.fertility)*(.45+.55*Math.min(1,c.water/50))*(1-c.smog*.006);
   }
 }
 for(const k in cells)if(!flows.has(k)){
   const c=cells[k];c.smog=Math.max(0,c.smog-elapsed*.09);c.water+=(75-c.water)*.01*elapsed;
   if(!c.smog&&Math.abs(c.water-75)<1)delete cells[k];
 }
}
