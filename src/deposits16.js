import {veins,properties} from './minerals16.js';
import {point} from './geo13.js';
// Broad regional biases only. Distances, depths, reserves and grades are invented.
const belts=[
 ['Atacama',-23.5,-68.3,'lithium'],['Uyuni',-20.2,-67.6,'lithium'],['Silver Peak',37.8,-117.6,'lithium'],
 ['Kupfergürtel',-11.8,27,'kobalt'],['Guinea',11,-13,'bauxit'],['Bushveld',-25,28,'chrom'],
 ['Great Dyke',-19,30.5,'chrom'],['Kemi',65.8,24.6,'chrom']
];
export const hash16=n=>{const f=Math.sin(n*13.743+5.17)*43879.2;return f-Math.floor(f)};
export function geology(s,x,z,depth){
 const origin=s.geo13||[0,0],band=Math.min(5,Math.max(0,Math.floor(depth/10)));
 const seed=Math.round(origin[0]*100)*7919+Math.round(origin[1]*100);
 const i=Math.floor((x+.48*z+Math.sin(z*.09)*4+band*3)/14);
 const j=Math.floor((z-.48*x)/54);
 const n=seed+i*719+j*9001+band*73,key=[i,j,band].join('/');
 const [lat,lon]=point(origin,x,z);
 const belt=belts.find(([,a,b])=>Math.hypot(lat-a,(lon-b)*Math.cos(lat*Math.PI/180))<2.2);
 const ore=belt&&hash16(n+54)<.53?belt[3]:veins[Math.floor(hash16(n)*veins.length)];
 const grade=15+Math.floor(80*hash16(n+1)),total=36+Math.floor(100*hash16(n+2));
 const left=Math.max(0,total-(s.journey.deep16?.used[key]||0));
 return {key,ore,grade,total,left,band,belt:belt?.[0],rock:['Lehm','Kalkstein','Schiefer','Granit','Basalt','Gneis'][band]};
}
export function deep(s){
 return s.journey.deep16??={used:{},clock:0,wear:{},pollution:0,addons:{},stock:{},orders:[],trips:[],serial:0,shares:0,delivered:0};
}
export function extract(s,x,z,depth,bulk=false){
 const site=geology(s,x,z,depth),d=deep(s);
 if(!site.left)return null;
 const prior=d.used[site.key]||0;
 d.used[site.key]=prior+1;
 const k=bulk?'bruch16':site.ore;
 const amount=bulk?1:1+Math.floor((prior+1)*site.grade/50)-Math.floor(prior*site.grade/50);
 if(!bulk)s.inv[k]=(s.inv[k]||0)+amount;
 return {k,amount};
}
export const loads={scanner16:1,lampe16:1,luft16:1,pumpe16:1,lore16:1,tbm16:1,kuehler16:8,leitung16:10,roboter16:5,kipper16:1,filter16:4,schutz16:8,schiff16:1,flug16:1};
export function take(s,k,n=1){
 if(s.creative)return true;
 if(!(s.inv[k]>=n))return false;
 s.inv[k]-=n;return true;
}
export function shaft(s,p){
 const d=deep(s);
 if(d.mine)return 'Der Schacht ist schon gebaut.';
 if(!take(s,'schacht16'))return 'Ein Förderkorb fehlt.';
 d.mine={x:Math.round(p.x),z:Math.round(p.z),level:0,i:0,j:0,air:100,water:0,cells:{},cargo:{},open:0};
 return 'Schacht eröffnet. Wähle eine Tiefe.';
}
export const cellKey=(m,x=m.i,z=m.j)=>[m.level,x,z].join('/');
export function tile(m,x,z){
 if(x===0&&z===0)return 'lift';
 if(Math.max(Math.abs(x),Math.abs(z))>24)return 'edge';
 const found=m.cells[cellKey(m,x,z)];if(found)return found;
 const v=Math.sin((m.x+x)*.82+m.level)+Math.cos((m.z+z)*.63-m.level);
 return v>1.63?'lake':v>1.12?'cave':'wall';
}
export function moveMine(s,op,v){
 const d=deep(s),m=d.mine;if(!m)return 'Zuerst Schacht bauen.';
 const a=d.addons;
 if(op==='return'){m.i=m.j=0;m.air=100;return 'Zum Förderkorb zurückgekehrt.'}
 if(op==='level'&&Number.isInteger(v)&&v>=0&&v<6){
  if(m.i||m.j)return 'Gehe zuerst zum Aufzug.';
  m.level=v;return 'Ankunft auf Sohle '+(1+v);
 }
 if(op==='support'){
  if(!m.i&&!m.j||tile(m,m.i,m.j)==='post')return 'Bereits gesichert.';
  if(!take(s,'stuetze16')&&!take(s,'holz',2))return '1 Stahlstütze oder 2 Holz fehlen.';
  m.cells[cellKey(m)]='post';return 'Stütze gesetzt.';
 }
 if(op==='rail'){
  if(!a.lore16)return 'Grubenlok installieren.';
  if(!m.i&&!m.j)return 'Du bist schon am Schacht.';
  const n=Math.abs(m.i)+Math.abs(m.j);
  if(!take(s,'stahl_schiene',n))return n+' Stahlschienen fehlen.';
  m.rail=[m.level,m.i,m.j];m.i=m.j=0;return 'Bahnlinie zum Schacht gebaut.';
 }
 if(op==='train'&&m.rail){
  if(!m.i&&!m.j)[m.level,m.i,m.j]=m.rail;
  else if(m.rail.join('/')===cellKey(m))m.i=m.j=0;
  else return 'An der Endstation einsteigen.';
  return 'Grubenbahn angekommen.';
 }
 if(!['move','blast'].includes(op)||!Number.isInteger(v)||v<0||v>3)return 'Unbekannte Aktion';
 const [dx,dz]=[[1,0],[0,1],[-1,0],[0,-1]][v];
 const blast=op==='blast';
 if(blast&&!take(s,'ladung16'))return 'Felsbrecher-Modul fehlt.';
 let result='';
 for(let step=0;step<(blast?4:a.tbm16?2:1);step++){
  const x=m.i+dx,z=m.j+dz,k=cellKey(m,x,z),kind=tile(m,x,z);
  if(kind==='edge'||m.open>=480&&kind==='wall')return 'Feldgrenze erreicht.';
  if((kind==='lake'||m.water>=85)&&!a.pumpe16)return 'Wasser sperrt den Weg. Grubenpumpe installieren.';
  if(kind==='rubble'){
   m.cells[k]='post';return 'Verbruch geräumt und gesichert.';
  }
  if(kind==='wall'){
   const deposit=extract(s,m.x+x*2,m.z+z*2,m.level*10+5);
   m.open++;m.cells[k]='floor';m.water=Math.min(100,m.water+1+m.level);
   result=deposit?'+'+deposit.amount+' '+deposit.k:'Ader erschöpft';
   if(!a.lore16&&deposit){s.inv[deposit.k]-=deposit.amount;m.cargo[deposit.k]=(m.cargo[deposit.k]||0)+deposit.amount}
  }
  m.i=x;m.j=z;
  if(!a.luft16)m.air-=3;
  if(m.air<=0){m.air=100;m.i=m.j=0;return 'Luft knapp · Rückholung zum Schacht.'}
 }
 return result||'Abschnitt erreicht.';
}
export function unload(s){
 const m=deep(s).mine;if(!m||m.i||m.j)return 'Zum Förderkorb zurückkehren.';
 for(const [k,n] of Object.entries(m.cargo))s.inv[k]=(s.inv[k]||0)+n;
 m.cargo={};return 'Fracht entladen.';
}
export const routes16=[
 ['Rotterdam','kipper16',22,1,12],['Singapur','schiff16',85,1.6,80],['Zürich','flug16',36,1.9,24]
];
export const market16=d=>Math.floor(d.clock/120)%7;
export function price16(d,k){
 const p=properties[k],base=p?6+p.m+2*p.h:veins.includes(k)?9:16;
 const shift=market16(d),scarcity=Math.max(.42,1-(d.stock[k]||0)*.012);
 return Math.max(1,Math.round(base*scarcity*(1+.34*Math.sin(k.charCodeAt(0)+shift*3+k.length)+ (shift===5?.54:0))));
}
export function commerce16(s,op,q,who,valid){
 const d=deep(s),{k,n,id,r}=q,company=s.journey.company;
 if(op==='share'||op==='sellShare'){
  if(!company)return 'Gründe zuerst eine Firma.';
  const price=30+Math.floor(Math.min(500,company.cash*.05))+price16(d,'nickel');
  if(op==='share'&&s.money>=price){s.money-=price;d.shares++;return 'Aktie gekauft · '+price+' Taler'}
  if(op==='sellShare'&&d.shares){s.money+=price;d.shares--;return 'Aktie verkauft · '+price+' Taler'}
  return 'Guthaben oder Aktien fehlen.';
 }
 if(op==='accept'||op==='cancel'){
  const order=d.orders.find(o=>o.id===id);
  if(!order||op==='accept'&&who===order.owner||op==='cancel'&&who!==order.owner&&who!=='host')return 'Auftrag nicht verfügbar.';
  if(op==='accept'&&!take(s,order.k,order.n))return 'Ware fehlt im Gruppenlager.';
  d.orders.splice(d.orders.indexOf(order),1);
  if(op==='accept'){d.delivered+=order.n;s.money+=order.reward;return 'Gemeinsam geliefert · +'+order.reward+' Taler'}
  return 'Auftrag entfernt.';
 }
 if(typeof k!=='string'||!valid(k)||!Number.isInteger(n)||n<1||n>80)return 'Menge oder Ware ungültig.';
 const price=price16(d,k);
 if(op==='order'&&d.orders.length<8){
  d.orders.push({owner:who,k,n,id:++d.serial,reward:Math.ceil(price*n*1.12)});return 'Auftrag für Mitspieler veröffentlicht.';
 }
 if(op==='ship'&&Number.isInteger(r)&&routes16[r]){
  const [name,vehicle,seconds,factor,max]=routes16[r];
  if(!d.addons[vehicle]||d.trips.some(t=>t.r===r))return 'Fahrzeug fehlt oder ist unterwegs.';
  if(n>max)return 'Maximal '+max+' Einheiten.';
  if(r===1&&!d.port)return 'Zuerst einen Hafen am Wasser bauen.';
  if(!s.creative&&!(s.inv[k]>=n&&s.inv.diesel16>=1))return 'Ware oder Industriekraftstoff fehlt.';
  take(s,k,n);take(s,'diesel16');
  d.trips.push({r,k,n,end:d.clock+seconds,value:Math.round(price*n*factor)});return 'Unterwegs nach '+name;
 }
 return 'Keine freie Route.';
}
export function tick16(s,w,dt,rain){
 const d=deep(s),a=d.addons,m=d.mine;
 const old=d.clock;d.clock+=dt;
 if(Math.floor(old)===Math.floor(d.clock))return;
 let paid=0;
 for(const t of d.trips)if(t.end<=d.clock){
  paid+=t.value;d.delivered+=t.n;d.stock[t.k]=(d.stock[t.k]||0)+t.n;
 }
 if(paid){d.trips=d.trips.filter(t=>t.end>d.clock);s.money+=paid}
 if(Math.floor(old/45)!==Math.floor(d.clock/45))for(const k in d.stock)d.stock[k]=Math.max(0,d.stock[k]-3);
 if(m){
  m.water=Math.max(0,m.water-(a.pumpe16?6:.08));
  if(a.luft16||!m.i&&!m.j)m.air=Math.min(100,m.air+5);
  if((m.i||m.j)&&Math.floor(d.clock)%16===0){
   const key=cellKey(m),dist=Math.abs(m.i)+Math.abs(m.j);
   if(dist>4&&m.cells[key]==='floor'&&![-1,0,1].some(t=>[0,1,-1].some(u=>tile(m,m.i+t,m.j+u)==='post'))){
    m.cells[key]='rubble';m.i=m.j=0;d.warning='Einsturz · Rückholung zum Aufzug';
   }
  }
 }
 const factories=w.buildings.filter(b=>b.def.automatic&&b.def.elec&&!b.paused);
 const used=new Set();
 let demand=0,emissions=0;
 for(const b of factories){
  const key=b.id;used.add(String(key));
  const z=d.wear[key]??={age:0,heat:0};
  if(b.working){
   emissions++;z.age+=.035+Math.max(0,rain-.2)*.052/(1+(a.schutz16||0));
   z.heat=Math.min(100,z.heat+1.6/(1+(a.kuehler16||0)));
  }else z.heat=Math.max(0,z.heat-3);
  if(z.heat>94)z.hot=true;if(z.heat<42)z.hot=false;
  if(z.age>=100&&take(s,'wartung16'))z.age=0;
  const active=b.working||b.over16;
  b.over16=active&&++demand>12+(a.leitung16||0)*10+(d.energy>d.clock?18:0);
  b.stop16=b.over16||z.hot||z.age>=100;
 }
 for(const id in d.wear)if(!used.has(id)){delete d.wear[id];const b=w.byId?.(+id);if(b)b.stop16=b.over16=false}
 d.pollution=Math.max(0,Math.min(100,d.pollution+emissions*.027-.015-(a.filter16||0)*.17));
 d.load=demand;
 w.boost16=1+Math.min(.5,(a.roboter16||0)*.1);
 return paid;
}
