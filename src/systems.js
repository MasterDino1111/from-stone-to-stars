import {faucet} from './home.js';
import {ITEMS,DIRS,BUILDINGS} from './data.js';

// Game parameters, grouped by the predominant material of a product.
const profiles={
 Holz:[.65,3,290,0,1,7,9],Gestein:[2.7,7,1250,0,2,1,0],Eisen:[7.8,6,1538,5,6,4,0],
 Stahl:[7.85,9,1450,4,5,6,0],Kupfer:[8.96,4,1085,10,10,7,0],Glas:[2.5,6,1300,0,1,1,0],
 Kunststoff:[1.1,3,155,0,1,8,6],Faser:[.45,2,210,0,1,9,8],Aluminium:[2.7,5,660,7,8,5,0],
 Wasser:[1,0,0,1,1,0,0],Organisch:[.9,1,160,1,1,3,5],Keramik:[2.4,9,1650,0,2,1,0]
};
const families={
 Holz:'holz balken papier karton',Stahl:'stahl achse nabe rahmen feder kugellager zahnrad',
 Kupfer:'kupfer kabel bronze',Glas:'glas scheibe optik quarz kristall',Wasser:'wasserkanne',
 Kunststoff:'plastik granulat reifen kleber harz nylon',Aluminium:'aluminium leichtbau rotorblatt',
 Keramik:'keramik porzellan fliese ziegel',Faser:'seil leder fell wolle tuch garn baumwolle leinen filz segel polster',
 Organisch:'holzrest fleisch braten nahrung milch brot weizen mehl kaese flachs',Gestein:'stein sand kohle erde beton ton kalk zement obsidian erz eisenerz'
};
export function material(k){
 const group=Object.keys(families).find(f=>families[f].split(' ').includes(k))||
 ({Lebensmittel:'Organisch',Textilien:'Faser',Geologie:'Gestein',Chemie:'Kunststoff'})[ITEMS[k]?.category]||'Eisen';
 const [density,hard,limit,conduct,thermal,flex,burn]=profiles[group];
 return {group,density,hard,limit,conduct,thermal,flex,burn};
}
export const stations=['kranwerk','formdruck','kernlabor','leitstand','biotop'];
export const beams=['balken','stahl','aluminium','kupfer','glas','plastik'];
export const drives=['Elektromotor','Hydraulik','Druckluft'];
export const sensors=['Bestand hinten','Bestand vorne','Temperatur','Tageslicht %','Regen %','Takt (0–59)'];
export const functions=['Einschalten','Ausschalten','Roboter holen','Roboter ablegen'];
export const samples={eisen:[26,30,'Fe'],kupfer:[29,35,'Cu'],aluminium:[13,14,'Al'],kohle:[6,6,'C'],silizium:[14,14,'Si']};
export const config=()=>({beam:'stahl',reach:1,drive:0,gear:1,filter:'holz',rules:[]});
export function validConfig(c){
 return !!c&&beams.includes(c.beam)&&[1,2,3,4].includes(c.reach)&&[1,2,3].includes(c.gear)&&[0,1,2].includes(c.drive)&&Object.hasOwn(ITEMS,c.filter)&&
 Array.isArray(c.rules)&&c.rules.length<=6&&c.rules.every(r=>Array.isArray(r)&&r.length===4&&r.every(Number.isInteger)&&sensors[r[0]]&&[0,1].includes(r[1])&&r[2]>=0&&r[2]<=999&&functions[r[3]]);
}
export function mechanics(c,k,heat,pressure){
 const m=material(c.beam),load=material(k).density*2.5;
 const strength=(m.hard*4+m.flex*2)*Math.max(.08,1-heat/m.limit*.8);
 const drive=[1,1.65,.78][c.drive]*(c.drive?pressure/100:1);
 const torque=(load+.55*m.density*c.reach)*c.reach;
 const capacity=Math.min(strength,32*c.gear*drive);
 return {load,torque,capacity,seconds:(1.8+.45*c.reach)*c.gear/[1,.82,1.4][c.drive],deflection:Math.min(.4,torque/(strength*15))};
}
export const control=(s,b)=>(s.devices??={})[b.id]??={cfg:config(),heat:20,wear:0,pressure:0,progress:0,cycles:0};
export function labState(state){return state.journey.lab??={devices:{},discoveries:{},completed:{},claimed:{},town:{}};}
function pay(s,bill){
 if(s.creative)return true;
 if(!Object.entries(bill).every(([k,n])=>s.inv[k]>=n))return false;
 for(const [k,n] of Object.entries(bill))s.inv[k]-=n;
 return true;
}
export function labAction(state,world,b,a){
 const s=labState(state);
 if(!b||!stations.includes(b.type))return 'Station nicht gefunden';
 const d=control(s,b);
 if(a.op==='service'){
   if(!pay(state,{schmieroel:1}))return 'Ein Schmieröl fehlt';
   d.wear=0;d.heat=20;return 'Wartung abgeschlossen';
 }
 if(a.op==='program'&&['kranwerk','leitstand'].includes(b.type)&&validConfig(a.cfg)){
   const c=a.cfg;
   if(b.type==='kranwerk'){
     const cost={[c.beam]:c.reach,zahnrad:c.gear};
     if(c.drive===1)cost.wasserkanne=1;
     if(!pay(state,cost))return 'Bauteile fehlen';
   }
   d.cfg=structuredClone(c);d.progress=0;d.pressure=0;d.installed=true;
   if(b.type==='leitstand'&&c.rules.length)s.programmed=true;
   return 'Konfiguration gespeichert';
 }
 if(b.broken||b.flooded||!world.hasElec(b))return 'Prüfe Defekt, Wasserstand und Strom';
 if(b.type==='kernlabor'&&a.op==='study'&&Object.hasOwn(samples,a.item)){
   const [p,n]=samples[a.item];
   if(a.p!==p||a.n!==n)return 'Vergleiche die Protonen und Neutronen mit dem Isotop.';
   if(s.discoveries[a.item])return 'Probe bereits analysiert';
   if(!pay(state,{[a.item]:1}))return 'Eine Materialprobe fehlt';
   s.discoveries[a.item]=true;state.inv.sensor++;return 'Isotop erkannt · Sensor erhalten';
 }
 if(b.type==='formdruck'&&a.op==='print'&&!d.job){
   const block=state.blocks?.find(x=>x.id===a.block);
   if(!block||!BUILDINGS[block.id]?.block)return 'Entwirf zuerst einen Block in der Baufabrik';
   const cost={...BUILDINGS[block.id].cost};cost.granulat=(cost.granulat||0)+1;
   if(!pay(state,cost))return 'Blockmaterial oder Granulat fehlt';
   d.job=block.id;d.progress=0;return 'Schichtdruck gestartet';
 }
 if(b.type==='biotop'&&a.op==='seed'){
   if(!pay(state,{erde:1,wasserkanne:1}))return 'Erde und Wasser fehlen';
   d.moisture=100;d.nutrients=100;return 'Boden versorgt';
 }
 return 'Vorgang nicht verfügbar';
}
function count(b,k){return b?.store?.[k]??b?.buf?.[k]??0;}
function transfer(w,src,dst,k){
 if(!src||!dst||src===dst||src.broken||dst.broken||src.flooded||dst.flooded||!w.accepts(dst,k))return false;
 if(!w.takeFrom(src,t=>t===k))return false;
 w.insert(dst,k,src.rot);return true;
}
function couple(w,b,c){
 const [x,z]=DIRS[b.rot],r=b.type==='kranwerk'?c.reach:1;
 return [w.at(b.x-x*r,b.z-z*r),w.at(b.x+x*r,b.z+z*r),w.at(b.x-z,b.z+x)];
}
function computer(w,b,d,env){
 const c=d.cfg,[src,dst,side]=couple(w,b,c),k=c.filter;
 const values=[count(src,k),count(dst,k),Math.round(d.heat),Math.round(100*w.daylight),Math.round(100*env.rain),Math.floor(env.time)%60];
 d.signal=true;d.readings=values;
 for(const [sensor,op,n,cmd] of c.rules){
   if(!(op?values[sensor]>=n:values[sensor]<n))continue;
   if(cmd<=1)d.signal=cmd===0;
   else if(d.cool<=0&&side?.def.bot&&w.hasElec(side)&&!side.broken&&!side.paused){
     const other=cmd===2?src:dst;
     if(side.trip||!other||other===side||other.broken||other.flooded||side.flooded)continue;
     if(cmd===2?!count(src,k)&&!src.out?.includes(k)&&src.item?.type!==k:!count(side,k)||!w.accepts(dst,k))continue;
     side.trip={item:k,dx:other.x-side.x,dz:other.z-side.z,dy:0,dst:other.id,progress:0,duration:.7,route:cmd};
     d.cool=1.5;d.cycles++;
   }
 }
 if(dst&&!dst.def.lab)dst.labStop=!d.signal;
 d.status=d.signal?'Ausgang an':'Ausgang aus';
}
function lift(w,b,d,dt,s){
 if(d.heat>material(d.cfg.beam).limit*.5){
   d.status='Material zu heiss';d.wear=Math.min(100,d.wear+dt);return;
 }
 if(!d.installed){d.status='Ausleger montieren';return;}
 const c=d.cfg,k=c.filter,[src,dst]=couple(w,b,c);
 d.pressure=Math.min(100,d.pressure+dt*(c.drive===1?22:42)*(1+material(c.beam).conduct*.025));
 const m=mechanics(c,k,d.heat,d.pressure);
 if(!src||!dst){d.status='Anschlüsse fehlen';return;}
 if(!count(src,k)&&!src.out?.includes(k)&&src.item?.type!==k){d.status='Wartet auf Ladung';return;}
 if(c.drive&&d.pressure<100){d.status='Druckaufbau';return;}
 if(m.torque>m.capacity){
   d.status='Überlast · Ausleger kürzen oder Material wechseln';
   d.wear=Math.min(100,d.wear+dt*3);d.bend=m.deflection;return;
 }
 d.bend=m.deflection;
 if(!w.accepts(dst,k)){d.status='Ziel voll oder ungeeignet';return;}
 d.status='Hebt';d.progress+=dt/m.seconds;
 if(d.progress>=1){
   d.progress=0;
   if(transfer(w,src,dst,k)){
     d.cycles++;s.lifted=true;d.pressure=0;d.heat+=9+c.gear+material(c.beam).burn*.5;
     d.wear+=m.torque/m.capacity*.8;
   }
 }
}
function ecology(w,b,d,dt,env,s){
 d.moisture=Math.max(0,Math.min(100,(d.moisture||0)+dt*(env.rain*2-.28)));
 if(d.moisture<15&&d.cool<=0){d.cool=4;if(faucet(w,b))d.moisture=100;}
 d.nutrients??=0;d.grass??=0;d.hares??=0;d.foxes??=0;
 if(d.moisture>10&&d.nutrients>0){
   d.grass=Math.min(100,d.grass+dt*(.5+w.daylight));d.nutrients=Math.max(0,d.nutrients-dt*.3);
 }
 d.progress+=dt/12;
 if(d.progress>=1){
   d.progress=0;
   if(d.grass>=10){d.hares=Math.min(12,d.hares+1);d.grass-=10;}
   else d.hares=Math.max(0,d.hares-1);
   if(d.hares>=4)d.foxes=Math.min(3,d.foxes+1);
   if(d.foxes&&d.hares){d.hares--;d.nutrients=Math.min(100,d.nutrients+4);s.foodChain=true;}
   else if(!d.hares)d.foxes=0;
   if(d.grass>20&&w.push(b,'nahrung')){d.grass-=5;d.cycles++;}
 }
 d.status=d.nutrients<=0?'Erde fehlt':d.moisture<=10?'Wasser fehlt':'Wachstum';
}
export function runSystems(w,state,dt,env){
 const s=labState(state);
 if(w.labVersion!==w.layoutVersion){
   w.labVersion=w.layoutVersion;w.labs=w.buildings.filter(b=>b.def.lab);
   for(const k of Object.keys(s.devices))if(!w.byId(+k))delete s.devices[k];
 }
 for(const b of w.labTargets||[])b.labStop=false;
 w.labTargets=[];
 for(const b of w.labs){
   const d=control(s,b),m=material(d.cfg.beam);
   d.cool=Math.max(0,(d.cool||0)-dt);
   d.heat=Math.max(10,d.heat-(d.heat-18)*dt*(.015*m.thermal+.1*env.rain));
   if(d.wear>=100){d.status='Wartung nötig';continue;}
   if(b.broken||b.flooded||b.paused||!w.hasElec(b)){d.status=b.broken?'Defekt':b.flooded?'Überflutet':b.paused?'Pausiert':'Strom fehlt';continue;}
   if(d.heat>60&&d.cool<=0){
     d.cool=4;
     if(faucet(w,b))d.heat=Math.max(18,d.heat-30);
   }
   if(d.heat>85){d.status='Kühlt ab';continue;}
   if(b.type==='leitstand'){
     computer(w,b,d,env);const dst=couple(w,b,d.cfg)[1];if(dst)w.labTargets.push(dst);
   }else if(b.type==='kranwerk')lift(w,b,d,dt,s);
   else if(b.type==='biotop')ecology(w,b,d,dt,env,s);
   else if(b.type==='formdruck'&&d.job){
     d.status='Druckt';d.progress+=dt/10;
     if(d.progress>=1){
       const kits=state.kits??={};kits[d.job]=(kits[d.job]||0)+1;
       d.job=null;d.progress=0;d.cycles++;d.heat+=16;d.wear+=1;s.printed=true;d.status='Bausatz fertig';
     }
   }else d.status='Bereit';
 }
}
export function visualSystems(w,state,dt){
 for(const b of w.labs||[]){
   if(!b.obj.visible)continue;
   const d=state.journey.lab?.devices?.[b.id];if(!d)continue;
   const arm=b.obj.getObjectByName('joint');
   if(arm){
     arm.scale.x=d.cfg.reach;
     arm.rotation.y+=(Math.PI*(1-Math.cos(d.progress*2*Math.PI))*.5-arm.rotation.y)*Math.min(1,dt*8);
     arm.rotation.z=-(d.bend||0);
   }
   const head=b.obj.getObjectByName('printHead');
   if(head){head.position.y=.38+.65*d.progress;head.position.x=.26*Math.sin(d.progress*80);}
   const crop=b.obj.getObjectByName('crop');if(crop)crop.scale.y=.1+(d.grass||0)*.01;
   const lamp=b.obj.getObjectByName('screen');if(lamp)lamp.visible=d.signal!==false&&d.status!=='Strom fehlt';
 }
}
