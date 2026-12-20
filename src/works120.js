// A taught operation is a successful transfer. Playback uses the same capacity,
// reserve, power and range checks as the demonstration.
export const programs120=s=>s.journey.shuttle120??={steps:[],index:0,loop:false,elapsed:0,count:0};
export function transfer120(w,step){
 const a=w.byId(step.from),b=w.byId(step.to),k=step.key;
 if(!a||!b||a===b||a.def.kind!=='storage'||!['storage','crafter','service','engine'].includes(b.def.kind))return 'Quelle oder Ziel fehlt';
 if(Math.hypot(a.x-b.x,a.z-b.z)>32)return 'Die Strecke ist länger als 32 m';
 if(a.broken||a.paused||b.broken||b.paused||a.flooded||b.flooded)return 'Gebäude ausser Betrieb';
 if(!w.hasElec(a))return 'Strom an der Quelle fehlt';
 if(!(a.store?.[k]>(a.def.reserve||0)))return 'Vorrat oder Reserve erreicht';
 if(!w.accepts(b,k))return 'Ziel voll oder falsches Material';
 a.store[k]--;w.insert(b,k);return null;
}
export function teach120(s,w,step){
 const p=programs120(s);
 if(p.steps.length>=24)return '24 Schritte erreicht';
 const err=transfer120(w,step);if(err)return err;
 p.steps.push({...step});p.loop=false;p.index=0;p.elapsed=0;
 return 'Ein Stück geliefert und Schritt gespeichert';
}
export function tick120(s,w,dt){
 const p=s.journey.shuttle120;
 if(!p?.loop||!p.steps.length)return;
 p.elapsed+=dt;
 if(p.elapsed<2)return;
 p.elapsed%=2;
 for(let j=0;j<p.steps.length;j++){
   const a=p.steps[p.index];p.index=(p.index+1)%p.steps.length;
   const err=transfer120(w,a);
   if(err){p.note=err;continue;}
   p.note='Letzte Lieferung · '+a.key+' → #'+a.to;
   p.count++;p.flight={...a,at:performance.now()};return;
 }
}
export function life120(c,d,b,f){
 const m=d.months;
 const bio=f.bio120??={birth:(f.i*7+3)%12,history:[],talent:['Handwerk','Technik','Forschung','Handel'][f.i%4],friends:[]};
 const add=text=>{bio.history.unshift('M'+m+' · '+text);bio.history.length=Math.min(8,bio.history.length);};
 if(m%12===bio.birth){add('Geburtstag · '+Math.floor(f.age)+' Jahre');f.joy=Math.min(100,f.joy+3);}
 if(f.sick&&!bio.ill)add('Erkrankt');
 if(!f.sick&&bio.ill)add('Wieder gesund');
 bio.ill=f.sick;
 if(f.job!==bio.lastJob){if(f.job)add('Beruf · '+f.job);bio.lastJob=f.job;}
 if(f.neighbor&&f.relation>72&&!bio.friends.includes(f.neighbor)){
   bio.friends.unshift(f.neighbor);bio.friends.length=Math.min(5,bio.friends.length);add('Freundschaft mit '+f.neighbor);
 }
 if(f.age>=65&&!bio.retired){bio.retired=true;add('Pensionierung');}
 if(f.kids&&f.childMonths===1)add('Nachwuchs');
 if(f.age>=18&&f.age<65&&f.cash>Math.max(5500,1200+24*(f.rent||0))&&f.joy>=70&&!bio.business&&m%6===f.i%6){
   f.cash-=1200;bio.business={capital:1200,sales:0,profit:0};add('Betrieb gegründet');
 }
 const firm=bio.business;
 if(firm){
   const clients=d.sites.filter(t=>t!==b&&t.families?.length).length;
   const demand=Math.min(6,clients+(f.degree?2:0));
   const profit=demand*(bio.talent==='Handel'?24:20)-32;
   firm.capital+=profit;firm.sales+=demand;firm.profit=profit;
   if(firm.capital>1350){f.cash+=firm.capital-1350;firm.capital=1350;}
   if(firm.capital<=0){delete bio.business;add('Betrieb geschlossen');}
 }
}
export function fleet120(s,w){
 const c=s.journey.district.soc,r=c.seven;
 if(!r||!r.line120)return;
 const stores=w.buildings?.filter(b=>b.def?.kind==='storage'&&b.store?.pruefwagen>0&&!b.broken&&!b.paused);
 if(!stores?.length)return;
 const b=stores.find(b=>s.journey.world50?.items?.some(o=>o.kind==='depot70'&&o.active&&!o.ruin&&Math.hypot(o.x-b.x,o.z-b.z)<=6));
 if(b&&(r.stock120||0)<8&&b.store.pruefwagen>(b.def.reserve||0)){
   b.store.pruefwagen--;r.stock120=(r.stock120||0)+1;
 }
}
export function roof120(walls,mat){
 const pts=walls.flat();
 if(!pts.length)return null;
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);
 const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs);
 if(Math.abs(b-a-d+c)>1e-7||b-a>10||b-a<1||walls.length!==4)return null;
 const sides=new Set();
 for(const [[x,z],[u,v]] of walls){
   if(x===u&&Math.abs(Math.abs(z-v)-d+c)<1e-7&&[a,b].includes(x))sides.add('x'+x);
   if(z===v&&Math.abs(Math.abs(x-u)-b+a)<1e-7&&[c,d].includes(z))sides.add('z'+z);
 }
 if(sides.size!==4)return null;
 return {shape:2,mat,length:Math.min(10000,Math.round((b-a)*1000+200)),high:Math.round((b-a)*260),up:2400,angle:0,dx:Math.round((a+b)*500),dz:Math.round((c+d)*500)};
}
const couriers=new WeakMap();
export function courier120(s,w,models,scene,away){
 const cargo=s.journey.shuttle120?.flight;
 let v=couriers.get(w);
 if(v)v.visible=false;
 if(away||!cargo)return;
 const t=(performance.now()-cargo.at)/1900;
 if(t<0||t>1)return;
 const a=w.byId(cargo.from),b=w.byId(cargo.to);if(!a||!b)return;
 if(!v){
   v=models.clone('drohnenport').getObjectByName('carrier');if(!v)return;
   scene.add(v);couriers.set(w,v);
 }
 const u=Math.sin(Math.PI*t)**2,x=b.x-a.x,z=b.z-a.z;
 v.visible=true;v.rotation.y=-Math.atan2(z,x)+(t>.5?Math.PI:0);
 v.position.set(a.x+.5+x*u,(a.y||0)*(1-u)+(b.y||0)*u+1.3+Math.min(1,6*u,6*(1-u))*3,a.z+.5+z*u);
 v.getObjectByName('cargo').visible=t<.5;
 for(const rotor of v.children)if(rotor.name==='rotor')rotor.rotation.y=t*135;
}
