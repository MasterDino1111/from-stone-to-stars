import {company,plot} from './projects.js';
import {drill,seep,shaft170} from './shaft170.js';
import {district,example,buildSite,findPlot,indexSites,syncPeople} from './district.js';
import {civ} from './civil60.js';
import {ITEMS} from './data.js';
import {heavy} from './build170.js';
export const life=s=>s.journey.life170??={clock:0,cars:{},trees:{},jobs:[],wages:{},serial:0};
export const cook={brot:{mehl:1,wasserkanne:1},kuchen:{mehl:1,honig:1,milch:1},braten:{fleisch:1}};
export const perish=['fleisch','milch','braten','brot','kuchen','nahrung'];
export function consume(s,bill){
 if(s.creative)return true;
 if(Object.entries(bill).some(([k,n])=>!(s.inv[k]>=n)))return false;
 for(const [k,n] of Object.entries(bill))s.inv[k]-=n;
 return true;
}
export function car(s,id){return life(s).cars[id]??={fuel:100,wear:0}}
export const at=(b,p,r=4)=>b&&!b.broken&&!b.flooded&&Math.hypot(b.x+b.def.size/2-p.x,b.z+b.def.size/2-p.z,b.y-p.y)<=r;
export function patch170(s,w,p,q,who,host,pouch,driving){
 const d=life(s),b=w.byId(q.id),c=s.journey.company,{op,k}=q,kind=b?.def.base||b?.type;
 if(!p||p.env||!Number.isFinite(p.x+p.y+p.z))return;
 if(op==='harvest'){
  const tree=w.nodes[q.id];if(!Number.isInteger(q.id)||!tree||tree.type!=='baum'||tree.map14||tree.covered70||Math.abs(tree.obj.position.y-p.y)>4||!tree.amount||tree.removed||Math.hypot(tree.x-p.x,tree.z-p.z)>4||d.trees[q.id]>d.clock)return;
  const item=tree.idx%7===0?'honig':'nahrung';
  s.inv[item]=(s.inv[item]||0)+2;d.trees[q.id]=d.clock+110;return '+2 '+ITEMS[item].name;
 }
 if(op==='order'){
  if(!host||!c||!['holz','eisen','brot','glas'].includes(k)||c.cash<15||d.jobs.length>=8)return 'Firma benötigt 15 Taler und einen freien Auftrag.';
  c.cash-=15;d.jobs.push({id:++d.serial,k,owner:who});return '15 Taler als Lohn hinterlegt.';
 }
 if(op==='cancel'||op==='work'){
  const job=d.jobs.find(a=>a.id===q.job);if(!job||!c)return;
  if(op==='cancel'&&host)c.cash+=15;
  else if(op==='work'&&who!==job.owner&&pouch[job.k]>=3){
   pouch[job.k]-=3;s.inv[job.k]=(s.inv[job.k]||0)+3;
   d.wages[who]=(d.wages[who]||0)+15;
  }else return 'Drei Stück aus deiner persönlichen Tasche erforderlich.';
  d.jobs.splice(d.jobs.indexOf(job),1);return 'Auftrag abgerechnet.';
 }
 if(op==='wage'&&d.wages[who]>=5){
  d.wages[who]-=5;pouch.nahrung=(pouch.nahrung||0)+1;return 'Proviant in der persönlichen Tasche.';
 }
 if(op==='company'&&host&&['found','deposit','buy','sell'].includes(k))return company(s,p,k,'Horizont');
 if(op==='rights'&&host&&c?.lots[plot(p)]){
  (c.rights??={})[plot(p)]=q.to||null;return 'Baurechte aktualisiert.';
 }
 if(op==='architect'&&host&&Number.isInteger(q.kind)&&[0,1,5].includes(q.kind)){
  const plan=example(q.kind).split('');
  if(q.kind===0){
   let slot=35;
   for(const tile of ['T','C','L','R','S'].slice(0,2+district(s).sites.length%4))plan[slot++]=tile;
  }
  const loc=findPlot(w,district(s),p,{code:plan.join(''),kind:q.kind,paint:1,name:['Gartenhaus','Dorfschule','','','','Lesesaal'][q.kind]});
  if(!loc)return 'Kein freies Bauland in der Nähe.';
  const msg=buildSite(s,w,p,loc);syncPeople(district(s));indexSites(w,district(s));w.districtDirty=true;return msg||'Bau abgeschlossen.';
 }
 if(!(b&&b===driving&&host&&heavy.includes(kind)&&['load','unload'].includes(op))&&!at(b,p))return 'Näher herantreten.';
 if(kind==='schacht170'){
  const m=shaft170(s);
  m.x??=b.x;m.z??=b.z;
  return drill(s,op,q.dir);
 }
 if(kind==='kuehl170'&&perish.includes(k)){
  const stock=b.store;
  if(op==='cool'&&s.inv[k]>0&&(w.hasElec(b)||s.creative)){
   s.inv[k]--;stock[k]=(stock[k]||0)+1;return 'Kühl eingelagert.';
  }
  if(op==='fetch'&&stock[k]>0){stock[k]--;s.inv[k]=(s.inv[k]||0)+1;return 'Entnommen.'}
  return 'Strom und Lebensmittel prüfen.';
 }
 if(kind==='ofen170'&&op==='cook'&&Object.hasOwn(cook,k)){
  if(!consume(s,{...cook[k],...(w.hasElec(b)?{}:{holz:1})}))return 'Zutaten oder Brennholz fehlen.';
  s.inv[k]=(s.inv[k]||0)+1;return 'Fertig · '+ITEMS[k].name;
 }
 if(kind==='wasch170'&&op==='wash'){
  if(!(s.creative||w.hasElec(b))||!consume(s,{wasserkanne:1}))return 'Strom und Wasser nötig.';
  civ(s).dirt=0;d.wash=d.clock+6;return 'Anzug gereinigt.';
 }
 if(!b.def.vehicle)return;
 const v=car(s,b.id);
 if(op==='fuel'&&v.fuel<100&&consume(s,{treibstoff:1})){v.fuel=100;return 'Vollgetankt.'}
 if(op==='fix'&&v.wear>0&&consume(s,{ersatzteil:1})){v.wear=0;return 'Fahrzeug repariert.'}
 if(op==='tank'&&kind==='tankwagen170'&&v.fuel>=20){
  const other=w.byId(q.other);
  if(!other?.def.vehicle||other===b||!at(other,p,6)||car(s,other.id).fuel>=100)return;
  const n=Math.min(20,100-car(s,other.id).fuel);v.fuel-=n;car(s,other.id).fuel+=n;return 'Umgefüllt.';
 }
 if(!heavy.includes(kind)||!host||v.wear>=100||v.fuel<=0)return;
 const chest=w.byId(q.other),r=kind==='kran170'?9:4;
 if(!chest||chest.def.kind!=='storage'||!at(chest,p,r))return;
 if(op==='load'&&!v.cargo&&Object.hasOwn(ITEMS,k)&&chest.store[k]>0){
  const n=Math.min(chest.store[k],kind==='kran170'?16:6);
  chest.store[k]-=n;v.cargo={k,n};v.fuel=Math.max(0,v.fuel-1);return 'Last aufgenommen.';
 }
 if(op==='unload'&&v.cargo){
  const {k,n}=v.cargo;chest.store[k]=(chest.store[k]||0)+n;delete v.cargo;return 'Abgeladen.';
 }
}
export function tick170(s,dt){
 const d=life(s),old=d.clock;d.clock+=dt;
 if(Math.floor(old/3)!==Math.floor(d.clock/3)&&s.journey.vox170)seep(s.journey.vox170);
 if(Math.floor(old/15)!==Math.floor(d.clock/15))for(const k in d.trees)if(d.trees[k]<=d.clock)delete d.trees[k];
}
