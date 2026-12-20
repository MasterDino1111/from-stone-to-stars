import {inspect,workshopState} from './invent.js';
import {inspectPlan,supported} from './garage.js';
import {DIRS,BUILDINGS} from './data.js';
import {DIG,DIGW,HALF_N,digState,height,height0} from './terrain.js';
import {reserved} from './mountain.js';
const pay=(s,bill)=>{
 if(s.creative)return true;
 if(Object.entries(bill).some(([k,n])=>!(s.inv[k]>=n)))return false;
 for(const [k,n] of Object.entries(bill))s.inv[k]-=n;
 return true;
};
export const near=(w,p,check)=>w.buildings.filter(b=>check(b)&&Math.hypot(b.x+.5-p.x,b.z+.5-p.z)<5).sort((a,b)=>Math.hypot(a.x+.5-p.x,a.z+.5-p.z)-Math.hypot(b.x+.5-p.x,b.z+.5-p.z))[0];
export const plot=p=>Math.floor(p.x/16)+','+Math.floor(p.z/16);
export const fleetBay=b=>supported.includes(b.type);
export const belt=b=>b.def.kind==='belt';
export const wall=b=>b.def.wall;
export const mount=(s,b)=>s.journey.drives?.[b?.id];
export function engineStats(plan,frame){
 const a=inspect(plan),mass=frame.mass+a.kg;
 const boost=Math.min(1.55,Math.sqrt(a.available*a.rpm/60)*1.85/mass**.54);
 return {mass,boost,rate:(mass/70+.35*a.motors)/120};
}
export function install(s,b,index){
 const kit=inspectPlan(s.journey.designs?.[b?.id],b?.type);
 if(!b||!fleetBay(b)||!kit||kit.error)return 'Baue zuerst mit F3 ein Fahrzeug.';
 const store=workshopState(s),stock=store.stock??=[],drives=s.journey.drives??={};
 const old=drives[b.id];
 if(index===-1){
   if(!old)return 'Kein Zusatzantrieb montiert.';
   if(stock.length>=64)return 'Maschinenlager voll.';
   old.plan.condition={energy:old.energy,wear:old.wear};stock.push(old.plan);delete drives[b.id];return 'Motor eingelagert.';
 }
 const plan=stock[index];if(!Number.isInteger(index)||index<0||!plan||old)return 'Prüfe das Lager oder baue den alten Motor aus.';
 const a=inspect(plan);
 if(!a.motors||a.fault)return 'Ein funktionsfähiger Motor ist nötig.';
 const spec=engineStats(plan,kit);
 if(b.type!=='rover'&&spec.mass>(b.type==='flieger'?kit.bill.rotorblatt*9:kit.bill.balken*12))return 'Zu schwer. Ergänze Flügel oder Schwimmer.';
 drives[b.id]={plan,...spec,energy:plan.condition?.energy??1,wear:plan.condition?.wear??0};stock.splice(index,1);
 return 'Antrieb montiert. Steige mit E ein.';
}
export function drivePower(d,dt,load){
 if(!d)return 1;
 if(d.energy<=0||d.wear>=1)return 1;
 d.energy=Math.max(0,d.energy-load*dt*d.rate);
 d.wear=Math.min(1,d.wear+load*dt*d.rate*.18);
 return 1+d.boost*(1-d.wear*.6);
}
export function company(s,p,op,name){
 const j=s.journey,key=plot(p),c=j.company;
 if(op==='found'){
   if(c||!name?.trim()||name.length>28)return 'Wähle einen Firmennamen mit bis zu 28 Zeichen.';
   if(!(s.money>=20))return '20 Taler Startkapital nötig.';
   s.money-=20;j.company={name:name.trim(),cash:20,lots:{},staff:0,next:60,sales:0};return 'Firma gegründet.';
 }
 if(!c)return 'Gründe zuerst eine Firma.';
 if(op==='deposit'&&s.money>=10){s.money-=10;c.cash+=10;return '10 Taler eingezahlt.';}
 if(op==='withdraw'&&c.cash>=10){s.money+=10;c.cash-=10;return '10 Taler abgehoben.';}
 if(op==='buy'&&!c.lots[key]&&c.cash>=12){c.cash-=12;c.lots[key]=true;return 'Betriebsgrundstück gekauft.';}
 if(op==='sell'&&c.lots[key]){delete c.lots[key];c.cash+=10;return 'Grundstück verkauft.';}
 if(op==='hire'&&c.staff<8&&c.cash>=2){c.staff++;return 'Arbeitsplatz eingerichtet.';}
 if(op==='dismiss'&&c.staff){c.staff--;return 'Stelle aufgehoben.';}
 if(op==='route'){
   const towns=Object.values(j.settlements||{});
   if(towns.length<2)return 'Gründe zwei Aussenposten.';
   c.route=!c.route;return c.route?'Städtehandel aktiv.':'Städtehandel gestoppt.';
 }
 return 'Prüfe Guthaben, Grundstück und offene Stellen.';
}
export function businessTick(s,w,workers,dt){
 const c=s.journey.company;if(!c)return;
 c.next-=dt;if(c.next>0)return;c.next=60;
 const staff=workers.filter(v=>v.job&&c.lots[plot(v.job)]).slice(0,c.staff);
 const wallets=s.wallets??={};let hired=0;
 for(const v of staff){
   if(c.cash<2)break;
   const id=v.hut.id+'-'+v.k;wallets[id]=(wallets[id]||0)+2;c.cash-=2;hired++;
   const crate=w.buildings.find(b=>b.type==='kiste'&&c.lots[plot(b)]&&b.store.balken>0);
   if(crate){crate.store.balken--;c.cash+=5;c.sales++;}
 }
 c.active=hired;
 const towns=Object.values(s.journey.settlements||{});
 if(c.route&&towns.length>1){
   const src=towns.find(t=>t.stock>=2&&t.food<12),dst=towns.find(t=>t!==src&&t.food>3&&t.stock<=58);
   if(src&&dst){src.stock-=2;dst.stock+=2;dst.food--;src.food++;c.trips=(c.trips||0)+1;}
 }
}
export function configureSite(s,w,p,op,value){
 const b=near(w,p,op==='speed'?belt:op==='pipe'||op==='wire'?wall:op==='pressure'?b=>b.type==='montage33':fleetBay);
 if(!b)return 'Keine passende Anlage in fünf Metern Entfernung.';
 if(op==='speed'&&[0,.25,.5,1,1.5,2].includes(value)){
   (s.journey.speeds??={})[b.id]=value;b.rate=value;return 'Band auf '+100*value+' % eingestellt.';
 }
 if(op==='pressure'&&['luft','wasser','aus'].includes(value)){
   const u=s.journey.inventions?.units[b.id];
   if(!u?.plan?.parts.some(o=>o.kind==='pumpe')||!u.plan.parts.some(o=>o.kind==='kolben'))return 'Pumpe und Kolben nötig.';
   u.medium=value;u.pressure=0;u.reserve=0;return 'Drucksystem umgestellt.';
 }
 if(op==='wire'||op==='pipe'){
   const lines=(s.journey.lines??={})[b.id]??={};
   if(lines[op])return 'Leitung bereits installiert.';
   if(!pay(s,{[op==='pipe'?'rohrteil':'kabel']:1}))return 'Material fehlt.';
   lines[op]=true;applyLines(w,s);return 'Leitung in der Wand verlegt.';
 }
 if(op==='motor')return install(s,b,value);
 const d=mount(s,b);
 if(op==='service'&&d){
   if(!pay(s,{kabel:1,zahnrad:1}))return 'Ein Kabel und ein Zahnrad nötig.';
   d.energy=1;d.wear=0;return 'Antrieb überholt und geladen.';
 }
 return 'Keine passende Aktion.';
}
export function applyLines(w,s){
 for(const [id,rate] of Object.entries(s.journey.speeds||{})){const b=w.byId(+id);if(b&&belt(b))b.rate=rate;}
 for(const [id,l] of Object.entries(s.journey.lines||{})){
   const b=w.byId(+id);if(!b?.def.wall)continue;
   b.pipe=!!l.pipe;
   if(l.wire&&!b.def.relay){b.def={...b.def,relay:true,radius:4};w._net=null;}
 }
}
export function layRow(s,w,p,type,dir,n,known,emit){
 if(!['wand','steinwand','boden','steinboden','wasserleitung','ogboden'].includes(type)||!known.includes(type)||!Number.isInteger(dir)||!DIRS[dir]||!Number.isInteger(n)||n<1||n>24)return 'Forschung, Länge oder Richtung prüfen.';
 const [dx,dz]=DIRS[dir],list=Array.from({length:n},(_,i)=>[Math.floor(p.x)+(i+1)*dx,Math.floor(p.z)+(i+1)*dz]);
 for(const [x,z] of list){const why=w.canPlace(type,x,z);if(why)return 'Baufeld '+x+' / '+z+' · '+why;}
 if(!pay(s,Object.fromEntries(Object.entries(BUILDINGS[type].cost).map(([k,v])=>[k,v*n]))))return 'Material fehlt für die gesamte Reihe.';
 for(const [x,z] of list)emit(w.place(type,x,z,(dir+3)%4));
 return n+' Teile gebaut.';
}
export function digRoute(s,w,p,kind,dir,n){
 if(!Number.isInteger(n)||n<2||n>24||!Number.isInteger(dir)||!DIRS[dir]||!['kanal','damm','stollen'].includes(kind))return {error:'Länge oder Richtung prüfen.'};
 const [dx,dz]=DIRS[dir],x=Math.round(p.x),z=Math.round(p.z),pts=[],tunnel=kind==='stollen';
 const floor=Math.max(.35,height(x,z));
 for(let i=1;i<=n;i++)for(let j=-1;j<=1;j++){
   const a=x+i*dx+j*dz,b=z+i*dz-j*dx;
   if(Math.max(Math.abs(a),Math.abs(b))>490||reserved(a,b)||Math.hypot(a,b)<4)return {error:'Zu nahe an einer Schutzzone.'};
   for(const u of [a-1,a])for(const v of [b-1,b])if(w.at(u,v)||w.deckAt(u,v)||w.nodeTiles.get(u+','+v)?.amount)return {error:'Räume zuerst das Feld '+u+' / '+v+'.'};
   const y=kind==='kanal'?-.7:kind==='damm'?Math.max(1.6,height(a,b)):floor;
   if(Math.abs(height(a,b)-y)>12)return {error:'Der Höhenunterschied ist zu gross.'};
   pts.push([a,b,y]);
 }
 if(tunnel&&(s.journey.tunnels?.length||0)>=48)return {error:'48 Stollen erreicht.'};
 if((s.journey.tunnels||[]).some(t=>pts.some(([a,b])=>{
   const [u,v]=DIRS[t.dir],i=(a-t.x)*u+(b-t.z)*v;
   return i>0&&i<=t.n&&Math.abs((a-t.x)*v-(b-t.z)*u)<2;
 })))return {error:'Hier liegt ein Stollen.'};
 if(!pay(s,tunnel?{balken:n,stein:n}:kind==='damm'?{erde:n*2,stein:n}:{}))return {error:'Material fehlt.'};
 if(kind==='kanal')s.inv.erde=(s.inv.erde||0)+pts.filter(([a,b,y])=>height(a,b)>y+.6).length;
 if(tunnel)(s.journey.tunnels??=[]).push({x,z,dir,n,floor});
 return {pts};
}
export function terraform(pts,tools,nature){
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
 for(const [x,z,y] of pts){
   DIG[(z+HALF_N)*DIGW+x+HALF_N]=y-height0(x,z);digState.on=true;
   x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z);
   nature.clearTile(x,z);
 }
 tools.refreshMesh(x0-2,z0-2,x1+2,z1+2);
}
export function sendProbe(s){
 if(!s.creative&&!['kern','solar','labor','dock'].every(m=>s.station?.includes(m)))return 'Die Station braucht Kern, Solar, Labor und Dock.';
 if(s.journey.probe)return 'Eine Expedition läuft bereits.';
 if(!pay(s,{chip:3,stahl:8,kabel:4}))return 'Material fehlt.';
 s.journey.probe=300;return 'Die Sonde ist gestartet.';
}
export function probeTick(s,dt){
 const j=s.journey;if(!(j.probe>0))return;
 j.probe=Math.max(0,j.probe-dt);
 if(!j.probe){j.surveys=(j.surveys||0)+1;s.inv.gold=(s.inv.gold||0)+3;return true;}
}
