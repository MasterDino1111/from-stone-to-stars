import {material} from './systems.js';
import {ITEMS,DIRS} from './data.js';
export const parts={
 reifen:['Laufrad','reifen'],hydraulik:['Hydraulikzylinder','rohrteil'],
 propeller:['Propeller','platte'],akku:['Akkumodul','akkupack'],solar:['Solarzelle','silizium'],
 fuss:['Roboterfuss','platte'],kabel:['Kabel','kabel'],luft:['Druckluftzylinder','rohrteil'],
 ram:['RAM','chip'],display:['Bildschirm','ledmodul'],sensor:['Bewegungsmelder','sensor'],profil:['Freies Profil','platte'],block:['Körper','schraube'],welle:['Achse','achse'],rad:['Zahnrad','zahnrad'],lager:['Kugellager','kugellager'],
 motor:['Motor','motor'],kolben:['Kolben','rohrteil'],feder:['Feder','feder'],gelenk:['Gelenk','schraube'],
 rolle:['Seilrolle','seil'],magnet:['Elektromagnet','kabel'],greifer:['Greifer','winkel'],licht:['Lampe','ledmodul'],
 spiegel:['Spiegel','scheibe'],linse:['Linse','optik'],chip:['Rechner','chip'],pumpe:['Pumpe','rohrteil']
};
export const mats=['stahl','balken','aluminium','kupfer','glas','plastik','keramik'];
export function part(kind='block',parent=-1,x=0,y=0,z=0){
 return {bore:0,outline:kind==="profil"?Array(12).fill(85):undefined,kind,parent,x,y,z,w:160,h:160,d:100,angle:0,mat:'aluminium',axis:2,join:'fest',teeth:16};
}
export const examples={
 'Türsensor':[part('chip'),part('sensor',0,0,180,0),part('motor',0,170,0,0)],
 'Funkkamera':[part('chip'),part('linse',0,0,0,140),part('kabel',0,0,170,0)],
 'Funkmonitor':[part('chip'),{...part('display',0,0,240,0),w:460,h:280,d:54},part('kabel',0,170,0,0)],
 'Frachtarm':[
 {...part('block'),w:520,h:100,d:340},
 part('motor',0,0,150,0),{...part('rad',1,0,0,130),teeth:12},
 {...part('rad',2,206,0,0),teeth:24,w:250,h:250},
 {...part('gelenk',0,0,320,0),join:'dreh'},
 {...part('block',4,170,0,0),w:350,h:56,d:60},
 {...part('kolben',5,180,-120,0),h:250,w:70,d:70,join:'hub'},
 part('greifer',6,0,-148,0),part('chip',0,-190,110,0)],
 'Federpresse':[{...part(),w:440,h:90,d:330},part('motor',0,-160,140,0),{...part('feder',0,0,180,0),h:300},{...part('kolben',2,0,210,0),join:'hub'},part('pumpe',0,160,140,0)],
 'Signallicht':[part('chip'),{...part('licht',0,0,200,0),mat:'glas'}],
 'Wachkamera':[part('chip'),part('sensor',0,0,170,0),part('linse',0,0,170,110),part('licht',0,180,0,0)],
 'Bordrechner':[part('chip'),part('ram',0,180,0,0),{...part('display',0,90,210,0),w:330,h:230,d:45},part('sensor',0,-120,190,0)],
 'Roboterzelle':[part('chip'),part('licht',0,0,180,0)],
 'Kompaktantrieb':[part('motor'),{...part('welle',0,0,0,142),d:210},part('rad',1,0,0,128),{...part('rad',2,144,0,0),teeth:12,w:130,h:130}],
 'Druckgreifer':[part('motor'),part('pumpe',0,180,0,0),{...part('kolben',1,0,200,0),join:'hub',axis:1},part('greifer',2,0,120,0),part('chip',0,-160,0,0)],
 'Schreitroboter':[part('motor'),part('chip',0,0,140,0),part('sensor',1,68,0,0),
 {...part('gelenk',0,0,-74,-82),join:'dreh',w:54,h:50,d:50},
 {...part('fuss',3,0,-110,0),h:200,w:64,d:58},
 {...part('gelenk',0,0,-74,82),join:'dreh',w:54,h:50,d:50},
 {...part('fuss',5,0,-110,0),h:200,w:64,d:58}],
 'Luftpresse':[part('motor'),part('pumpe',0,180,0,0),{...part('luft',1,0,172,0),axis:1,join:'hub',h:246}],
 'Solarlüfter':[part('motor'),{...part('welle',0,0,0,100),d:160},{...part('propeller',1,0,0,95),w:460,h:460,d:32},part('akku',0,0,-162,0),{...part('solar',0,0,160,0),w:360,h:24,d:230}],
 'Temperaturregler':[part('motor'),{...part('propeller',0,0,0,80),w:360,h:360,d:32},part('chip',0,-166,0,0)],
 'Solarpumpe':[part('motor'),part('pumpe',0,165,0,0),{...part('propeller',1,0,0,80),w:190,h:190,d:36},part('akku',0,-165,0,0),{...part('solar',0,0,130,0),w:480,h:25,d:210}],
 'Leer':[part()]
};
for(const [name,base] of [['Mobilkran','Frachtarm'],['Hubwagen','Druckgreifer'],['Schaufellader','Federpresse']]){
 const plan=structuredClone(examples[base]);
 for(const x of [-160,160])for(const z of [-208,208])
  plan.push({...part('reifen',0,x,-75,z),join:'dreh',mat:'plastik',w:144,h:144,d:74});
 const i=plan.findIndex(a=>a.kind==='kolben');
 if(i>=0)plan[i].kind='hydraulik';
 if(!plan.some(o=>o.kind==='pumpe'))plan.push(part('pumpe',0,-180,120,0));
 examples[name]=plan;
}
export function draft(name='Frachtarm'){
 return {name,parts:structuredClone(examples[name]),cargo:'holz',channel:0,code:name==='Türsensor'?'IN A BEWEGUNG\nOUT A':name==='Funkkamera'||name==='Funkmonitor'?'SET A 1\nOUT A':name==='Temperaturregler'?'IN A TEMP\nGT B A 25\nOUT B':name==='Schreitroboter'?'SET A 1\nOUT A':name==='Wachkamera'?'IN A BEWEGUNG\nSEND A\nOUT A':name==='Bordrechner'?'LOAD A 0\nADD A A 1\nSTORE 0 A\nMOD B A 8\nCLR\nPIX B 4 1':name==='Roboterzelle'?'IN A DEPOT\nGT B A 0\nSKIP B\nBRING 1\nNOT C B\nSKIP C\nHOLE 1':'IN A HINTEN\nGT B A 0\nOUT B\nSET C 1\nMOD D T 8\nCLR\nPIX D C B'};
}
// Small, bounded instruction set. No JS, network or host access.
const ops={LOAD:2,STORE:2,HOLE:1,BRING:1,SET:2,IN:2,ADD:3,SUB:3,MUL:3,MOD:3,AND:3,OR:3,XOR:3,NOT:2,GT:3,EQ:3,OUT:1,SEND:1,PIX:3,CLR:0,SKIP:1};
const inputs=['BEWEGUNG','DEPOT','HINTEN','VORNE','LICHT','REGEN','FUNK','TASTE','TEMP'];
export function compile(code){
 if(typeof code!=='string'||code.length>1300)throw Error('Maximal 1300 Zeichen');
 const rows=[];
 for(const [i,s] of code.toUpperCase().split('\n').entries()){
   const line=s.split('#')[0].trim();if(!line)continue;
   const [op,...a]=line.split(/\s+/);
   const register=/^[A-H]$/,operand=/^(?:[A-HT]|-?\d{1,4})$/;
   if(!Object.hasOwn(ops,op)||a.length!==ops[op]||
      (op==='IN'?(!register.test(a[0])||!inputs.includes(a[1])):
       !a.every(x=>operand.test(x))||(ops[op]>=2&&op!=='PIX'&&op!=='STORE'&&!register.test(a[0]))))throw Error('Fehler in Zeile '+(i+1));
   rows.push([op,...a]);
 }
 if(rows.length>64)throw Error('Maximal 64 Befehle');
 return rows;
}
export function run(rows,vm,io){
 const r=vm.r??={},pixels=vm.pixels??=Array(64).fill(0);
 const val=k=>k==='T'?vm.t||0:/^[A-H]$/.test(k)?r[k]||0:Number(k);
 vm.on=true;vm.send=0;vm.route=0;
 for(let i=0;i<rows.length;i++){
   const [op,k,b,c]=rows[i],x=val(b),y=val(c);
   switch(op){
    case 'LOAD':r[k]=vm.ram?.[x&31]||0;break;
    case 'STORE':(vm.ram??=Array(32).fill(0))[val(k)&31]=(x<<16)>>16;break;
    case 'IN':r[k]=io[b]||0;break;
    case 'SET':r[k]=x;break;
    case 'ADD':r[k]=x+y;break;
    case 'SUB':r[k]=x-y;break;
    case 'MUL':r[k]=x*y;break;
    case 'MOD':r[k]=y?x%y:0;break;
    case 'AND':r[k]=x&y;break;
    case 'OR':r[k]=x|y;break;
    case 'XOR':r[k]=x^y;break;
    case 'NOT':r[k]=+!x;break;
    case 'EQ':r[k]=+(x===y);break;
    case 'GT':r[k]=+(x>y);break;
    case 'SKIP':if(!val(k))i++;break;
    case 'OUT':vm.on=!!val(k);break;
    case 'HOLE':if(val(k))vm.route=2;break;
    case 'BRING':if(val(k))vm.route=3;break;
    case 'SEND':vm.send=val(k);break;
    case 'CLR':pixels.fill(0);break;
    case 'PIX':if(val(k)>=0&&val(k)<8&&x>=0&&x<8)pixels[8*x+val(k)]=+!!y;break;
   }
   if(k&&Object.hasOwn(r,k))r[k]=(r[k]<<16)>>16;
 }
 vm.t=((vm.t||0)+1)%32768;
 return vm;
}
export function contour(p){
 return p.outline.map((r,i)=>[Math.cos(i*Math.PI/6)*r/200,Math.sin(i*Math.PI/6)*r/200]);
}
export function inspect(p){
 if(!p||typeof p.name!=='string'||!p.name.trim()||p.name.length>32||!Array.isArray(p.parts)||!p.parts.length||p.parts.length>48||
   !Object.hasOwn(ITEMS,p.cargo)||!Number.isInteger(p.channel)||p.channel<0||p.channel>15)throw Error('Ungültiger Plan');
 const bill={},ratios=[],positions=[],kinds=new Set();
 let kg=0,torque=0,force=0,rpm=60,motors=0,joints=0;
 const add=(k,n)=>bill[k]=(bill[k]||0)+n;
 for(const [i,o] of p.parts.entries()){
   if(!o||!Object.hasOwn(parts,o.kind)||!mats.includes(o.mat)||!['fest','dreh','hub','schweiss'].includes(o.join)||
    ![0,1,2].includes(o.axis)||![o.w,o.h,o.d].every(n=>Number.isInteger(n)&&n>=10&&n<=1000)||
    ![o.x,o.y,o.z].every(n=>Number.isInteger(n)&&Math.abs(n)<=1000)||!Number.isInteger(o.angle)||Math.abs(o.angle)>360||
    !Number.isInteger(o.parent)||o.parent>=i||o.parent< -1||!Number.isInteger(o.teeth)||o.teeth<6||o.teeth>64)throw Error('Ungültiges Teil '+(i+1));
   if(o.outline!==undefined||o.kind==='profil'){
     if(!Array.isArray(o.outline)||o.outline.length!==12||!o.outline.every(n=>Number.isInteger(n)&&n>=10&&n<=100))throw Error('Ungültige Kontur');
   }
   const hole=o.bore??0;
   if(!Number.isInteger(hole)||hole<0||hole>80||hole&&(!['profil','block'].includes(o.kind)||o.kind==='profil'&&hole>Math.min(...o.outline)*.9))throw Error('Bohrung verkleinern oder Profil vergrössern');
   const area=o.kind==='profil'?o.outline.reduce((s,n,j)=>s+n*o.outline[(j+1)%12],0)/160000:1;
   const intrinsic=parts[o.kind][1],m=material(o.mat),vol=(area-Math.PI*(hole/200)**2)*o.w*o.h*o.d/1e6;
   add(o.mat,Math.ceil(vol/10));add(intrinsic,1);
   if(o.join==='schweiss')add('stahl',1);
   if(o.join==='dreh'||o.join==='hub'){add('kugellager',1);joints++;}
   const parent=p.parts[o.parent],weight=vol*m.density*(['block','profil'].includes(o.kind)?1:.42);
   const reach=(positions[o.parent]||0)+Math.hypot(o.x,o.y,o.z)/1000;
   positions.push(reach);kg+=weight;torque+=weight*reach*.55;
   let ratio=ratios[o.parent]??1;
   if(o.kind==='motor'){motors++;force+=48;ratio=1;}
   if(o.kind==='rad'&&parent?.kind==='rad')ratio*=-parent.teeth/o.teeth;
   if(o.kind==='rolle')ratio*=.5;
   if(Math.abs(ratio)>12||Math.abs(ratio)<.025)throw Error('Übersetzung ausserhalb des Testbereichs');
   ratios.push(ratio);kinds.add(o.kind);
   if(['rad','rolle'].includes(o.kind))rpm=60*Math.abs(ratio);
 }
 const load=material(p.cargo).density*2.5;
 const available=force*60/rpm+(kinds.has('pumpe')?15:0);
 const need=torque+load;
 const transport=kinds.has('greifer')||kinds.has('magnet');
 const fault=kinds.has('propeller')&&!motors?'Propeller braucht einen Motor':transport&&!motors?'Motor fehlt':transport&&kinds.has('magnet')&&!kinds.has('greifer')&&!['Eisen','Stahl'].includes(material(p.cargo).group)?'Ladung ist nicht magnetisch':motors&&need>available?'Überlast · Untersetzung erhöhen oder Masse reduzieren':'';
 return {kg,need,available,rpm,ratios,bill,motors,joints,transport,fault,rows:compile(p.code),cpu:kinds.has('chip'),cycle:Math.max(1,180/rpm)};
}
export function cleanPlan(raw){
 inspect(raw);
 return {name:raw.name.trim(),cargo:raw.cargo,channel:raw.channel,code:raw.code,parts:raw.parts.map(o=>Object.fromEntries(Object.keys(part()).map(k=>[k,o[k]])))};
}
export function workshopState(state){return state.journey.inventions??={plans:[],units:{}};}
export function fabricate(s,b,plan,n){
 if(b?.type!=='montage33'||!Number.isInteger(n)||n<1||n>10)return 'Ungültige Montage';
 const store=workshopState(s),p=cleanPlan(plan),info=inspect(p);
 if(info.fault)return info.fault;
 if(info.rows.some(([op])=>['LOAD','STORE'].includes(op))&&!p.parts.some(k=>k.kind==='ram'))return 'RAM-Bauteil fehlt';
 const unit=store.units[b.id]??={queue:[],done:0};
 if(unit.queue.length+n>10)return 'Höchstens zehn Aufträge';
 const bill=Object.entries(info.bill);
 if(!s.creative&&bill.some(([k,v])=>!(s.inv[k]>=v*n)))return 'Material fehlt';
 if(!s.creative)for(const [k,v] of bill)s.inv[k]-=v*n;
 for(let i=0;i<n;i++)unit.queue.push(structuredClone(p));
 return '';
}
const count=(b,k)=>b?.store?.[k]??b?.buf?.[k]??0;
export function heating(temp,motors,on,dt,rain){
 return Math.max(18,temp+dt*((on&&temp<100?motors*1.8:0)-(temp-18)*(.06+.05*rain)));
}
export function operate(w,s,dt,env){
 const store=s.journey.inventions;if(!store)return;
 const signals={};
 for(const [id,u] of Object.entries(store.units)){
   const b=w.byId(+id);
   if(!b||b.type!=='montage33'){delete store.units[id];continue;}
   u.running=false;
   if(b.broken||b.flooded||b.paused||b.labStop||!w.hasElec(b)){u.status='Versorgung prüfen';continue;}
   if(u.queue.length&&(!u.plan||(store.stock?.length||0)<64)){
     u.build=(u.build||0)+dt;
     if(u.build>=6){
       u.build=0;const plan=u.queue.shift();u.done++;
       if(!u.plan){u.plan=plan;u.vm={};}
       else (store.stock??=[]).push(plan);
     }
   }
   if(!u.plan){b.rig?.dispose();b.rig=null;b.rigStamp=null;u.status='Montiert';continue;}
   if(b.blueprint!==u.plan){b.blueprint=u.plan;b.info=inspect(u.plan);}
   const p=u.plan,a=b.info,k=p.cargo,[x,z]=DIRS[b.rot],src=w.at(b.x-x,b.z-z),dst=w.at(b.x+x,b.z+z);
   const vm=u.vm,bot=w.at(b.x-z,b.z+x);
   const motion=p.parts.some(t=>t.kind==='sensor')&&((w.pilot&&Math.hypot(w.pilot.x-b.x-.5,w.pilot.z-b.z-.5)<5&&Math.hypot((u.px??w.pilot.x)-w.pilot.x,(u.pz??w.pilot.z)-w.pilot.z)>.03)||env.visitors?.some(q=>q?.speed>.03&&Math.hypot(q.x-b.x-.5,q.z-b.z-.5)<5));
   u.px=w.pilot?.x;u.pz=w.pilot?.z;
   const io={BEWEGUNG:+!!motion,DEPOT:bot?.def.bot?count(bot,k):0,HINTEN:count(src,k),VORNE:count(dst,k),TEMP:Math.round(u.temp||20),LICHT:Math.round(w.daylight*100),REGEN:Math.round(env.rain*100),FUNK:store.signals?.[p.channel]||0,TASTE:u.key||0};
   run(a.cpu?a.rows:[],vm,io);u.key=0;
   if(vm.send)signals[p.channel]=vm.send;
   u.temp=heating(u.temp||20,a.motors,vm.on&&!a.fault,dt,env.rain);
   const hydraulic=u.medium==='wasser',compressed=u.medium==='luft';
   if(hydraulic||compressed){
     if(hydraulic&&!u.reserve&&(s.creative||s.inv.wasserkanne>0)){
       if(!s.creative)s.inv.wasserkanne--;u.reserve=20;
     }
     const pressure=vm.on&&(!hydraulic||u.reserve)?(hydraulic?.46:.84):-.25;
     u.pressure=Math.min(1,Math.max(0,(u.pressure||0)+dt*pressure));
   }
   if(u.temp>=100)u.overheat=(u.overheat||0)+dt;
   if(u.overheat>=4){b.broken=true;u.overheat=0;u.temp=20;u.status='Hitzeschaden · reparieren';continue;}
   u.running=vm.on&&u.temp<100&&!a.fault;
   u.status=!vm.on?'Pause per Programm':u.temp>=100?'Kühlt ab':a.fault||'In Betrieb';
   if(!u.running)continue;
   if((hydraulic||compressed)&&((hydraulic&&!u.reserve)||u.pressure<.6)){
     u.running=false;u.status=hydraulic&&!u.reserve?'Wasser fehlt':'Druckaufbau';continue;
   }
   if(vm.route){
     const pick=vm.route===2,other=pick?src:dst;
     if(!bot?.def.bot||!other)u.status='Depot rechts und zwei Kisten nötig';
     else if(bot.trip)u.status='Roboter unterwegs';
     else if(!bot.broken&&!bot.paused&&!bot.flooded&&!other.broken&&!other.flooded&&w.hasElec(bot)&&w.accepts(pick?bot:dst,k)&&count(pick?src:bot,k)){
       bot.trip={item:k,dx:other.x-bot.x,dz:other.z-bot.z,dy:0,dst:other.id,progress:0,duration:.7,route:vm.route};u.status='Roboter startet';
     }else u.status='Roboter wartet';
   }
   if(a.transport){
     const ready=src&&dst&&!src.broken&&!src.flooded&&!dst.broken&&!dst.flooded&&w.accepts(dst,k);
     if(!ready){u.status='Anschlüsse prüfen';continue;}
     u.time=(u.time||0)+dt;
     if(u.time>=a.cycle*(hydraulic?.62:compressed?.78:1)){
       u.time=0;
       if(w.takeFrom(src,t=>t===k)){w.insert(dst,k,b.rot);
         if(hydraulic){u.reserve--;u.pressure-=.55;}
         if(compressed)u.pressure-=.45;
         u.moved=(u.moved||0)+1;}
       else u.status='Wartet auf Ladung';
     }
   }
 }
 store.signals=signals;
}
export function handleStudio(state,b,action){
 const data=workshopState(state),cmd=action.cmd;
 if(cmd==='save'){
   const p=cleanPlan(action.plan);
   const i=data.plans.findIndex(o=>o.name===p.name);
   if(i>=0)data.plans[i]=p;
   else if(data.plans.length<24)data.plans.push(p);
   else return 'Die 24 Speicherplätze sind voll.';
   return '';
 }
 if(cmd==='delete'){data.plans.splice(action.index,1);return '';}
 if(b?.type!=='montage33')return 'Baue zuerst eine Montagebank und öffne sie mit E.';
 if(cmd==='produce')return fabricate(state,b,action.plan,action.n);
 const unit=data.units[b.id]??={queue:[],done:0};
 const stock=data.stock??=[];
 if(cmd==='swap'){
   if(unit.plan&&stock.length>=64&&action.index===-1)return 'Lager voll';
   const plan=action.index<0?null:stock.splice(action.index,1)[0];
   if(unit.plan)stock.push(unit.plan);
   unit.plan=plan;unit.medium="aus";unit.reserve=0;unit.pressure=0;unit.vm={};unit.time=0;unit.temp=20;return '';
 }
 return 'Unbekannte Aktion';
}
