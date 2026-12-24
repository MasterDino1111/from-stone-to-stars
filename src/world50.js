import {devices202,stepHeight} from './living202.js';
import {height,isWater} from './terrain.js';
import {inspect,cleanPlan,run} from './invent.js';
import {spend} from './research36.js';
import {ITEMS,DIRS} from './data.js';
export const lab=s=>s.journey.world50??={items:[],serial:0,plots:[],templates:[],orbit:[],messages:[],clock:0,faces:{},snow:0};
export const facilities={
 well:['Brunnen',{stein:5,rohrteil:2}],pump:['Druckpumpe',{motor:1,rohrteil:3}],tank:['Wasserturm',{stahl:6,rohrteil:3}],
 gate:['Schleuse',{balken:4,schraube:2}],wheel:['Turbine',{zahnrad:2,achse:1}],filter:['Klärwerk',{kohle:3,rohrteil:2}],
 garden:['Bewässerung',{rohrteil:2}],drain:['Kanalablauf',{stein:2,rohrteil:1}],
 cafe:['Restaurant',{holz:18,glas:3}],shop:['Supermarkt',{holz:20,glas:6}],cinema:['Kino',{holz:18,ledmodul:1}],
 club:['Fussballplatz',{holz:12}],park:['Freizeitpark',{stahl:6,motor:1}],law:['Gericht',{stein:24}],
 watch:['Polizei',{stein:12}],jail:['Gefängnis',{stein:20,stahl:3}],depot70:['Warenlager',{holz:12,stein:6}],plant70:['Autofabrik',{stahl:12,motor:2,glas:4}],fuel70:['Tankstelle',{stahl:5,rohrteil:3}],dealer:['Autohaus',{glas:10,stahl:5}]
};
export const waterTypes=Object.keys(facilities).slice(0,8);
export const skins50=['Fichte','Granit','Messing','Glas'];
export const forms=['Wand','Rundwand','Dach','Wendeltreppe','Tür','Fenster','Lamellen','Tisch','Stuhl','Leiter','Bett','Podest','Seilwinde','Betonfundament','Garagentor','Balkon','Terrasse','Wasserleitung','Abwasserrohr','Stromkabel','Rolltreppe'];
export const log=(v,t)=>{v.messages.unshift(t);v.messages.length=Math.min(v.messages.length,18);};
export function normalize50(raw){
 if(!raw||!Number.isInteger(raw.shape)||!forms[raw.shape]||!Number.isInteger(raw.mat)||!skins50[raw.mat])throw Error('Bauteil ungültig');
 const o={shape:raw.shape,mat:raw.mat};
 for(const [k,min,max] of [['length',250,10000],['high',200,6000],['angle',-180,180],['dx',-12000,12000],['dz',-12000,12000],['up',0,12000]]){
   const n=raw[k];if(!Number.isInteger(n)||n<min||n>max)throw Error('Mass prüfen · '+k+' '+min+' bis '+max);
   o[k]=n;
 }
 return o;
}
export function parse50(text){
 if(typeof text!=='string'||text.length>20000||!text.startsWith('BAU5-'))throw Error('Baucode fehlt');
 const list=JSON.parse(text.slice(5));if(!Array.isArray(list)||!list.length||list.length>48)throw Error('1 bis 48 Teile');
 return list.map(normalize50);
}
export function geometry50(o,x,z){
 const a=o.angle*Math.PI/180;
 return {...o,x:x+o.dx/1000,z:z+o.dz/1000,a,l:o.length/1000,h:o.high/1000};
}
export function local50(o,x,z){
 const dx=x-o.x,dz=z-o.z;
 return [dx*Math.cos(o.a)-dz*Math.sin(o.a),dx*Math.sin(o.a)+dz*Math.cos(o.a)];
}
export function floor50(v,x,z,feet){
 let y=-Infinity;if(!v)return y;
 for(const o of v.items){
   if(o.ruin||o.kind!=='part'&&o.unit!==5||Math.abs(x-o.x)>6||Math.abs(z-o.z)>6)continue;
   const [a,b]=local50(o,x,z);
   if(o.shape===20){
     const top=stepHeight(o,a,b);
     if(top<=feet+.34)y=Math.max(y,top);
   }
   if(o.shape===3&&Math.hypot(a,b)<o.l*.5){
     const u=((Math.atan2(b,a)+Math.PI)/(2*Math.PI));
     const top=o.y+o.h*Math.ceil(u*24)/24;
     if(top<feet+.34)y=Math.max(y,top);
   }
   if(!(o.cellar&&Math.max(Math.abs(a),Math.abs(b))<.78)&&[11,13,15,16].includes(o.shape)&&Math.max(Math.abs(a),Math.abs(b))<=o.l/2&&o.y+o.h<=feet+.34)y=Math.max(y,o.y+o.h);
   if(o.shape===12&&Math.abs(a)<.65&&Math.abs(b)<.65&&o.y+(o.lift||0)<feet+.35)y=Math.max(y,o.y+(o.lift||0));
 }
 return y;
}
export function solid50(v,x,z,feet){
 if(!v)return false;
 for(const o of v.items){
   if(o.ruin||o.kind!=='part'||feet>o.y+o.h-.04||feet+1.45<o.y||Math.abs(x-o.x)>6||Math.abs(z-o.z)>6)continue;
   const [a,b]=local50(o,x,z);
   if(o.shape===1&&Math.abs(Math.hypot(a,b)-o.l/2)<.18&&b<0)return true;
   if([0,4,5,6,14].includes(o.shape)&&(!o.open||o.shape===5)&&Math.abs(a)<o.l*.5+.1&&Math.abs(b)<.19)return true;
   if(o.shape===7&&Math.abs(a)<o.l/2&&Math.abs(b)<.38)return true;
 }
 return false;
}
export function install50(s,w,p,list){
 const v=lab(s),bill={},pos=front(p),pending=[];
 if(v.items.length+list.length>160||!list.length)return 'Bis zu 160 Objekte';
 for(const raw of list){
   const o=geometry50(normalize50(raw),pos.x,pos.z),k=['holz','stein','kupfer','glas'][o.mat];
   o.y=height(o.x,o.z)+o.up/1000;o.kind='part';
   if(!Number.isFinite(o.y)||isWater(o.x,o.z)&&!w.deckAt?.(o.x,o.z)||w.cityTiles?.has(Math.floor(o.x)+','+Math.floor(o.z)))return 'Standort belegt oder unter Wasser.';
   if(o.up>200&&![...v.items,...pending].some(t=>t.kind==='part'&&!t.ruin&&(t.shape!==13||t.cure>=60)&&Math.abs(t.y+t.h-o.y)<.35&&Math.hypot(t.x-o.x,t.z-o.z)<(t.l+o.l)/2+.1))return 'Tragendes Bauteil fehlt.';
   if(solid50({items:[o]},p.pos.x,p.pos.z,p.pos.y))return 'Du stehst im Bauweg.';
   if(o.shape===20){
     if(o.h>o.l*.8||o.l<1.5)return 'Rolltreppe mindestens 1,5 m lang, Höhe höchstens 80 % der Länge.';
     bill.motor=(bill.motor||0)+1;bill.stahl=(bill.stahl||0)+Math.ceil(o.l);bill.kabel=(bill.kabel||0)+2;
   }else if(o.shape===13){
     o.mat=1;o.cure=0;
     for(const mat of ['zement','sand','wasserkanne'])bill[mat]=(bill[mat]||0)+Math.ceil(o.l*o.l*o.h);
   }else if(o.shape>=17){
     const key=o.shape===19?'kupfer':'rohrteil';bill[key]=(bill[key]||0)+Math.ceil(o.l);
   }else if(o.shape===15||o.shape===16)bill[k]=(bill[k]||0)+Math.ceil(o.l*o.l);
   else bill[k]=(bill[k]||0)+Math.ceil(o.l*o.h);
   pending.push(o);
 }
 if(!spend(s,bill))return 'Material fehlt · '+cost50(bill);
 for(const o of pending)v.items.push({...o,id:++v.serial});
 return pending.length+' Bauteile montiert';
}
export const front=p=>({x:p.pos.x+3*Math.cos(p.face),z:p.pos.z-3*Math.sin(p.face)});
export const cost50=b=>Object.entries(b).map(([k,n])=>n+' '+(ITEMS[k]?.name||k)).join(' · ');
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function place50(s,w,p,k,raw){
 const v=lab(s),pos=front(p);let plan,bill;
 if(k==='rig'){plan=cleanPlan(raw);const info=inspect(plan);if(info.fault)return info.fault;bill=info.bill;}
 else bill=facilities[k]?.[1];
 if(!bill||v.items.length>=160||v.items.some(o=>distance(o,pos)<1.35)||w.at(Math.floor(pos.x),Math.floor(pos.z))||w.cityTiles?.has(Math.floor(pos.x)+','+Math.floor(pos.z)))return 'Hier ist kein Platz.';
 if(!waterTypes.includes(k)&&isWater(pos.x,pos.z))return 'An Land bauen.';
 if(!spend(s,bill))return 'Material fehlt · '+cost50(bill);
 const o={...pos,rot:(Math.round(-p.face*2/Math.PI)%4+4)%4,kind:k,id:++v.serial,y:height(pos.x,pos.z),plan,paid100:s.creative?null:{...bill},active:true,storage:0,power:0,wear:0,phase:0};
 v.items.push(o);return 'Gebaut · '+(plan?.name||facilities[k][0]);
}
// Pressure head in metres of water. Each directed pipe has one inlet and one outlet.
export function pipe50(s,from,to){
 const v=lab(s),a=v.items.find(o=>o.id===from),b=v.items.find(o=>o.id===to);
 if(!a||!b||a===b||!waterTypes.includes(a.kind)||!waterTypes.includes(b.kind)||a.to===to||distance(a,b)>36)return 'Zwei verschiedene Anschlüsse bis 36 m wählen.';
 const n=Math.ceil(distance(a,b)/3);
 if(!spend(s,{rohrteil:n}))return n+' Rohrteile fehlen.';
 a.to=to;return 'Rohr verlegt · '+n+' Teile';
}
export function waterStep50(s,w,v,dt,rain,fluid){
 const items=v.items.filter(o=>waterTypes.includes(o.kind)),inflow=new Map();
 for(const o of items){
   o.flow=0;
   if(!o.active)continue;
   if(o.kind==='well'){
     const cells=s.journey.regions??={},id=Math.floor(o.x/32)+','+Math.floor(o.z/32);
     const cell=cells[id]??={water:75,smog:0,fertility:85};
     const gain=Math.max(0,Math.min(5-o.storage,dt*(.2+rain*.6),cell?cell.water/2:5));
     if(cell)cell.water-=gain*2;o.storage+=gain;
   }
   if(o.kind==='drain'||o.kind==='gate')o.storage+=fluid?.draw?.(o.x,o.z,Math.max(0,Math.min(6-o.storage,dt*.8)))||0;
   if(o.kind==='pump'&&o.power<1&&(s.creative||s.inv.kohle>0)){if(!s.creative)s.inv.kohle--;o.power+=90;}
   const b=items.find(t=>t.id===o.to);
   const head=o.y+(o.kind==='tank'?3:0)+o.storage*.24+(o.kind==='pump'&&o.power>=1?12:0);
   o.pressure=Math.max(0,head-o.y)*.0981;
   if(b&&b.active){
     const dh=head-b.y-b.storage*.24-(b.kind==='tank'?3:0);
     const n=Math.max(0,Math.min(o.storage,8-b.storage-(inflow.get(b)||0),dt*.68*Math.sqrt(Math.max(0,dh))/(1+distance(o,b)*.06)));
     inflow.set(b,(inflow.get(b)||0)+n);o.storage-=n;o.flow=n/dt;
     if(o.kind==='pump')o.power=Math.max(0,o.power-n*3);
     if(o.kind==='wheel')o.power+=n*Math.max(.1,dh)*.6;
   }else if(o.kind==='gate'&&o.storage>.02){
     const n=Math.min(o.storage,dt*.48);
     if(fluid?.release?.(o.x+1,o.z,n)){o.storage-=n;o.flow=n/dt;}
   }
   if(o.kind==='filter'&&o.storage>=1){o.storage-=1;s.inv.wasserkanne=(s.inv.wasserkanne||0)+1;}
   if(o.kind==='garden'){
     for(const b of w.buildings)if(b.type==='feld'&&distance(o,b)<9&&o.storage>=.03&&(b.soil??0)<.99){
       b.soil=Math.min(1,(b.soil||0)+.05);o.storage-=.03;
     }
   }
 }
 for(const [o,n] of inflow)o.storage+=n;
}
const rigInfo=new WeakMap();
export function machineStep50(s,v,o,dt,p,rain,w){
 let info=rigInfo.get(o);if(!info||info.plan!==o.plan){
   info=inspect(o.plan);
   const count=k=>o.plan.parts.filter(t=>t.kind===k).length;
   info.panels=count('solar');info.battery=count('akku')*60;info.fans=count('propeller');info.pump=count('pumpe');
   info.plan=o.plan;rigInfo.set(o,info);
 }const vm=o.vm??={},wheel=v.items.find(t=>t.kind==='wheel'&&t.power>=.25&&distance(t,o)<8);
 const visible=Math.hypot(p.x-o.x,(p.y??o.y)-o.y,p.z-o.z)<5||w?.visitors202?.some(t=>!t.env&&Math.hypot(t.x-o.x,t.y-o.y,t.z-o.z)<5),rot=o.rot||0,[dx,dz]=DIRS[rot],x=Math.floor(o.x),z=Math.floor(o.z);
 const src=w?.at(x-dx,z-dz),dst=w?.at(x+dx,z+dz),k=o.plan.cargo;
 const count=b=>b?.store?.[k]??b?.buf?.[k]??0;
 if(info.cpu)run(info.rows,vm,{BEWEGUNG:+visible,DEPOT:0,HINTEN:count(src),VORNE:count(dst),LICHT:Math.round((w?.daylight??1)*100),REGEN:Math.round(100*rain),TASTE:+!!o.key,TEMP:Math.round(o.temp||20),FUNK:v.signals?.[o.plan.channel]||0});
 if(vm.send&&o.active)(v.next??={})[o.plan.channel]=vm.send;o.key=false;
 const demand=dt*.35*Math.max(1,info.motors);
 const sunlight=Math.max(0,(w?.daylight??1)-.1)*(1-rain*.6);
 const pv=info.panels*.56*dt*sunlight;
 const enabled=o.active&&(!info.cpu||vm.on)&&o.wear<100&&(o.temp||0)<104;
 const load=enabled?Math.max(0,demand-pv):0;
 o.charge=Math.min(info.battery,(o.charge||0)+Math.max(0,pv-(enabled?demand:0)));
 const need=Math.max(0,load-o.charge);
 const source=wheel&&wheel.power>=need?wheel:o;
 if(source===o&&need>o.power&&!info.panels&&(s.creative||s.inv.kohle>0)){if(!s.creative)s.inv.kohle--;o.power+=60;}
 o.running=enabled&&source.power>=need;
 if(o.running)o.charge=Math.max(0,o.charge-load);
 if(o.running){source.power-=need;o.wear=Math.min(100,o.wear+dt*(.009+info.need*.0002));}
 o.temp=Math.max(18,(o.temp||20)+dt*((o.running?2.6*info.motors:0)-((o.temp||20)-18)*(.055+.04*rain)));
 if(o.plan.parts.some(q=>q.kind==='luft')){
   o.air=Math.max(0,Math.min(1,(o.air||0)+dt*(o.running?.24:-.1)));
 }
 const torque=o.running?(o.air??1)*Math.min(1,info.available/Math.max(1,info.need)):0;
 o.omega=((o.omega||0)+dt*torque*3)/(1+dt*(3+o.wear*.01));
 o.phase+=dt*o.omega;
 if(info.fans){
   o.flow=0;
   if(o.running){
     const speed=Math.min(2,Math.abs(o.omega)*info.fans*info.rpm/60);
     if(info.pump){
       const a=v.items.find(b=>b.id===o.inlet),b=v.items.find(b=>b.id===o.outlet);
       if(a&&b&&a!==b&&a.active&&b.active&&waterTypes.includes(a.kind)&&waterTypes.includes(b.kind)&&distance(a,o)<=12&&distance(b,o)<=12){
         const amount=Math.max(0,Math.min(a.storage,8-b.storage,dt*speed*.6*Math.max(0,1-Math.max(0,b.y-a.y)/12)));
         a.storage-=amount;b.storage+=amount;o.flow=amount/dt;
       }
     }else for(const t of v.items)if(t.kind==='rig'&&distance(t,o)<=6&&t.temp>18)t.temp=Math.max(18,t.temp-dt*speed*5);
   }
 }
 if(o.running&&o.plan.parts.some(q=>q.kind==='fuss'))o.stride=Math.sin(o.phase*.9)*1.25;
 if(o.running&&info.transport&&src&&dst&&src!==dst&&!src.broken&&!dst.broken&&!src.flooded&&!dst.flooded&&w.accepts(dst,k)){
   o.elapsed=(o.elapsed||0)+dt;
   if(o.elapsed>=info.cycle){
     o.elapsed=0;
     if(w.takeFrom(src,t=>t===k)){w.insert(dst,k,rot);o.moved=(o.moved||0)+1;}
   }
 }
 if(o.running&&o.plan.parts.some(x=>x.kind==='feder')){
   const x=o.flex||0,u=o.velocity||0;
   o.velocity=u+dt*(6*Math.sin(o.phase*6.28)-14*x-4*u);
   o.flex=Math.max(-.45,Math.min(.45,x+dt*o.velocity));
 }
}
// Two-body elliptic orbit, kilometres and seconds. Time in the sky is accelerated.
export function orbit50(alt,e,inc,t){
 const a=(6371+alt)/(1-e),mean=(Math.sqrt(398600.44/a**3)*t)%(2*Math.PI);
 let E=mean;for(let i=0;i<6;i++)E-=(E-e*Math.sin(E)-mean)/(1-e*Math.cos(E));
 const x=a*(Math.cos(E)-e),r=a*(1-e*Math.cos(E)),z=a*Math.sqrt(1-e*e)*Math.sin(E);
 return {x,y:z*Math.sin(inc),z:z*Math.cos(inc),alt:r-6371,speed:Math.sqrt(398600.44*(2/r-1/a)),minutes:2*Math.PI*Math.sqrt(a**3/398600.44)/60};
}
export function launch50(s,alt,e,inc,plan){
 const v=lab(s);
 if(!Number.isFinite(alt+e+inc)||alt<180||alt>36000||e<0||e>.7||inc<0||inc>180||v.orbit.length>=16)return 'Flugbahn prüfen · höchstens 16 Satelliten.';
 let cost={stahl:6,chip:2,kabel:4,motor:2};
 if(plan){plan=cleanPlan(plan);for(const [k,n] of Object.entries(inspect(plan).bill))cost[k]=(cost[k]||0)+n;}
 if(!spend(s,cost))return 'Material fehlt · '+cost50(cost);
 v.orbit.push({alt,e,inc:inc*Math.PI/180,plan,start:v.clock,modules:[]});return 'Start gelungen.';
}
export const worlds=['Eiswelt','Wüstenwelt','Giftwelt','Urwaldwelt','Vulkanwelt','Exotische Welt'];
export function mission50(s,kind,index,planet){
 const v=lab(s),o=v.orbit[index];
 if(!o)return 'Zuerst einen Satelliten starten.';
 const bill={solar:{silizium:2,kabel:1},habitat:{stahl:5,glas:3},dock:{stahl:3,motor:1},lab:{chip:2,glas:3},cargo:{nahrung:5},signal:{chip:1},climate:{wasserkanne:3,erde:2}};
 if(!Object.hasOwn(bill,kind))return 'Auftrag ungültig.';
 if(['solar','habitat','dock','lab'].includes(kind)){
   if(o.modules.includes(kind))return 'Bereits montiert.';
   if(!spend(s,bill[kind]))return cost50(bill[kind]);
   o.modules.push(kind);return 'Modul montiert.';
 }
 if(!o.modules.includes('solar'))return 'Solarmodul fehlt.';
 if(kind==='signal'){
   if(!o.modules.includes('lab')||!o.modules.includes('habitat'))return 'Forschungslabor und Habitat fehlen.';
   if(o.contact)return 'Kontakt besteht bereits.';
   if(!spend(s,bill[kind]))return cost50(bill[kind]);
   o.contact=true;log(v,'Antwort aus dem Helix-System · Silizium gegen Lebensmittel.');return 'Erstkontakt hergestellt.';
 }
 if(!Number.isInteger(planet)||planet<0||planet>=6||!o.modules.includes('dock'))return 'Andockmodul und Ziel erforderlich.';
 if(o.trip)return 'Frachtkapsel unterwegs.';
 if(kind==='climate'&&!s.journey.colonies?.[planet]?.some(m=>m.k==='klima'))return 'Baue zuerst eine Klimastation auf dem Zielplaneten.';
 if(!spend(s,bill[kind]))return cost50(bill[kind]);
 o.trip={kind,planet,left:60};return 'Start · Flugzeit 60 Sekunden.';
}
export function service50(s,d,kind){
 const v=lab(s),homes=d?.sites?.filter(b=>b.families?.length)||[],pop=homes.flatMap(b=>b.families);
 for(const o of v.items){
   if(!o.active||!facilities[o.kind]||waterTypes.includes(o.kind))continue;
   const buyers=homes.filter(b=>distance(o,b)<80).flatMap(b=>b.families);
   o.visits=0;
   for(const f of buyers){
     const food=['cafe','shop'].includes(o.kind),fun=['park','club','cinema'].includes(o.kind);
     if(!fun&&!food)continue;
     const fee=food?15:9;if(f.cash<fee||food&&(!(o.storage>=1)||f.food>=4)||fun&&f.joy>=98)continue;
     f.cash-=fee;s.money+=fee;o.visits++;f.last50=facilities[o.kind][0];
     if(food){o.storage--;f.food+=2;}else f.joy=Math.min(100,f.joy+4);
   }
 }
 if(pop.length&&kind%4===0){
   const all=k=>v.items.some(o=>o.kind===k&&o.active);
   const resolved=all('watch')&&all('law')&&all('jail');
   if(!resolved&&pop.some(f=>f.joy<50))v.cases=(v.cases||0)+1;
   if(resolved&&v.cases){v.cases--;log(v,'Gericht · Ein Diebstahl wurde aufgeklärt.');}
 }
}
export function step50(s,w,p,dt,sky,winter,fluid){
 const v=s.journey.world50||(winter>.6||sky.wx?.snow?lab(s):null);if(!v)return;
 v.clock+=dt;
 v.snow=Math.max(0,Math.min(1,v.snow+dt*(sky.wx?.snow?sky.rain*.025:(sky.wx?.temp??(winter>.6?-3:10))>0?-.009:0)));
 waterStep50(s,w,v,dt,sky.rain,fluid);
 for(const o of v.items){
   if(o.kind==='rig')machineStep50(s,v,o,dt,p,sky.rain,w);
   if(o.kind==='part'&&o.shape===12)o.lift=Math.max(0,Math.min(o.h,(o.lift||0)+(o.open?1:-1)*dt*.82));
 }
 devices202(v.items);
 v.signals=v.next||{};delete v.next;
 for(const o of v.orbit){
   if(!o.trip)continue;
   o.trip.left-=dt;
   if(o.trip.left>0)continue;
   const {kind,planet}=o.trip;delete o.trip;
   if(kind==='climate'){
     const climate=v.climate??={};climate[planet]=Math.min(100,(climate[planet]||0)+10);log(v,'Klimastation '+(planet+1)+' · '+climate[planet]+' %');
   }else{
     const k=o.contact?'silizium':'eisen';s.inv[k]=(s.inv[k]||0)+4;log(v,'Fracht angekommen · 4 '+ITEMS[k].name);
   }
 }
 const d=s.journey.district;
 if(d&&d.months!==(v.lastMonth??0))service50(s,d,d.months);
 v.lastMonth=d?.months||0;
}
