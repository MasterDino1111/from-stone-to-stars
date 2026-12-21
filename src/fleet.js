import {ships,road180,vessel,truck180} from './vehicles180.js';
import {heavy,heavyModel} from './build170.js';
import {vehicles,aircraft} from './airfield162.js';
import {combatModel} from './arsenal153.js';
import * as T from 'three';
export const fleet={
 ...vehicles,
 panzer:['⛨','Panzer · Luchs',1.86,{stahl:14,motor:2,steuerung:1,platte:6},'#819570'],
 jet:['✈','Jet · Falke',6.5,{aluminium:10,titan:4,motor:2,steuerung:2,scheibe:2},'#68e3ff'],
 velo:['🚲','Fahrrad',1.75,{rohrteil:2,zahnrad:2,leder:1},'#5de8b5'],
 moto:['🏍','Motorrad',2.7,{fahrwerk:1,reifen:2,leder:1},'#ef714a'],
 rover:['🚙','Elektroauto',2.45,{fahrwerk:1,reifen:4,polster:2,scheibe:2},'#5ed6d0'],
 laster:['🚚','Lastwagen',1.95,{fahrwerk:1,reifen:6,platte:4,polster:1},'#e9a542'],
 taucherboot:['🤿','Tauchboot',1.9,{motor:2,akkupack:1,stahl:6,scheibe:3},'#ffba47'],
 helikopter:['🚁','Helikopter',3.1,{rotorblatt:4,motor:2,akkupack:2,scheibe:3},'#df7655'],
 flieger:['✈','Flugzeug',4.3,{rotorblatt:2,motor:2,segel:4,aluminium:5,steuerung:1},'#91bdfa'],
 raumgleiter:['🚀','Raumgleiter',5,{triebwerk:2,hitzeschild:3,titan:4},'#c9abff']
};
export const fly=k=>[...aircraft,'jet','helikopter','flieger','raumgleiter'].includes(k);
export const pads=Object.fromEntries(Object.entries(fleet).map(([id,[icon,name,,cost]])=>[id,[icon,name,cost,
 'Mit E einsteigen und aussteigen. '+(fly(id)?'Leertaste steigt, Q sinkt. ':id==='taucherboot'?'Auf dem Wasser bauen. Q taucht, Leertaste steigt. ':'')+(id==='laster'?'Umschalt + E öffnet den Laderaum. ':'')+(id==='segel180'?'Nutzt den Wind.':id==='velo'?'Fährt mit Muskelkraft.':'Start mit Strom am Stellplatz oder 1 Treibstoff.'),
 {kind:id==='laster'?'storage':'station',vehicle:true,walk:true,water:id==='taucherboot'||ships.includes(id)}]]));
export function chassis(id,box,bake){
 const g=new T.Group(),color=fleet[id][4],ink='#192e3d',metal='#b5ced6',glass='#417c91',air=fly(id),bike=id==='velo'||id==='moto',sub=id==='taucherboot',truck=id==='laster';
 const b=(...args)=>box(g,...args);
 if(id==='panzer'||id==='jet'){combatModel(id,b);return bake(g)}
 const wheelMat=new T.MeshStandardMaterial({color:ink});
 function wheel(x,z,r){
   const m=new T.Mesh(new T.TorusGeometry(r,r*.26,6,14),wheelMat);m.position.set(x,r*1.26,z);m.name='axle180';m.userData.rest=r*1.26;g.add(m);
   const rim=new T.Mesh(new T.BoxGeometry(r*1.6,.078,.155),new T.MeshStandardMaterial({color:metal}));m.add(rim);
 }
 if(ships.includes(id)){vessel(id,b);return bake(g)}
 if(road180.includes(id)){truck180(id,b,wheel);return bake(g)}
 if(bike){
   for(const s of [-1,1]){wheel(.58*s,0,.27);b(color,s*.32,.52,0,.71,.085,.09,-s*.58);}
   b(ink,-.12,.72,0,.49,.12,.27);b(metal,.43,.84,0,.06,.63,.07,.32);
   b(ink,.34,1.13,0,.08,.07,.59);
   if(id==='moto')b(color,.1,.6,0,.6,.34,.44);
 }else{
   b(ink,0,.38,0,2.21,.19,1.07);
   b(color,0,.58,0,2.36,.36,1.18);
   b(glass,.65,.94,0,.12,.55,1.03,.29);
   for(const s of [-1,1]){
     b(metal,.65,.94,.51*s,.12,.62,.07,.29);
     b('#feffbf',1.19,.61,s*.38,.06,.14,.27);
     b('#eb4448',-1.19,.57,s*.42,.05,.12,.16);
     if(!air&&!sub)for(const x of truck?[-1,-.43,.79]:[-.79,.79])wheel(x,.58*s,.24);
     if(air||sub)b(metal,-.3,.19,s*.46,1.74,.09,.11);
   }
   if(truck){b(ink,-.84,1.18,0,.88,1.22,1.23);for(let i=0;i<4;i++)b(color,-.84,.8+i*.26,0,.93,.12,1.26);}
   if(sub){b(color,-.72,.95,0,.77,.52,1.1);b(ink,-.68,1.32,0,.25,.61,.26);b(glass,-.56,1.61,0,.48,.18,.21);}
   if(air){
     b(color,-1.65,.84,0,1.7,.26,.36,-.23);b(color,-2.37,1.18,0,.43,.74,.18,.34);
     if(id==='helikopter'||id==='rettung162'){
       b(ink,-.49,1.55,0,.15,1.58,.16);
       b(metal,-.49,2.38,0,4.52,.065,.19,0,'blade');
     }else{
       b(color,-.2,.66,0,.72,.14,4.7);b(metal,-2.21,1,0,.4,.11,1.5);
       if(id==='flieger'||id==='doppel162')b(ink,1.27,.64,0,.1,1.59,.12,0,'prop');
       else for(const s of [-1,1])b('#79fff7',-1.25,.57,.38*s,.4,.24,.27);
     }
   }
 }
 if(id==='rover'){
  const steering=new T.Mesh(new T.TorusGeometry(.19,.024,6,20),wheelMat);
  steering.position.set(.39,.99,0);steering.rotation.y=1.18;steering.name='steering180';g.add(steering);
  steering.add(new T.Mesh(new T.BoxGeometry(.36,.032,.037),wheelMat));
  b(ink,.41,.78,.13,.14,.035,.105,0,'pedal180');
  b(metal,1.2,.53,0,.075,.14,.96,0,'bumper180');
 }
 if(heavy.includes(id))heavyModel(id,b);
 if(id==='doppel162'){
   b(color,-.18,1.72,0,.8,.12,4.94);
   for(const z of [-1.8,-.66,.66,1.8])b(ink,-.11,1.18,z,.07,1.1,.07);
 }
 if(id==='cargo162'){
  b(color,-.82,2.18,0,1.76,.09,1.71);
  b(ink,-.82,.74,0,1.74,.09,1.7);
  for(const side of [-1,1]){
   for(const x of [-1.66,-.86,0])b(color,x,1.49,side*.82,.084,1.39,.073);
   for(const x of [-1.28,-.49]){
    b(ink,x,1.02,side*.55,.48,.1,.43);
    b('#386692',x-.24,1.26,side*.55,.08,.55,.43);
   }
  }
  for(const s of [-1,1]){b(ink,-.2,.43,1.45*s,1,.48,.44);b('#df7530',-.87,1.09,.675*s,1.61,.23,.06)}
  g.scale.setScalar(1.42);
 }
 if(id==='rettung162')for(const s of [-1,1]){
  b(color,-.68,1,.56*s,.96,.86,.19);b('#bf3030',-.66,1,.67*s,.47,.13,.035);b('#bf3030',-.66,1,.67*s,.13,.47,.035);
 }
 if(id==='bus162'){
  b(color,-.54,1.94,0,3.36,.15,1.36);b(color,-1.58,.64,0,1.29,.53,1.19);
  b(color,-2.13,1.31,0,.14,1.26,1.28);
  for(const s of [-1,1])for(let i=0;i<5;i++){
   b(glass,.73-i*.62,1.53,.63*s,.54,.64,.06);b(color,.73-i*.62,1,.63*s,.62,.43,.07);
  }
  g.scale.set(1.4,1.14,1.55);
 }
 if(id==='quad162'){b(ink,-.28,.84,0,.83,.15,.52);b(ink,.44,1.11,0,.1,.07,1.48);g.scale.set(.84,1,1)}
 if(id==='schlepper162'){
  b(metal,-1.78,.36,0,1.55,.12,.12);b(ink,-2.61,.44,0,1.51,.13,1.24);
  for(const s of [-1,1]){wheel(-2.64,.62*s,.2);b(s>0?'#b25334':'#357f96',-2.6,.8,.29*s,1.28,.57,.52)}
 }
 if(id==='rover'){
   g.scale.set(1.58,1.19,1.44);
   for(const s of [-1,1]){
     b(ink,-.04,.84,s*.28,.48,.16,.34);
     b(ink,-.28,1,s*.28,.13,.45,.34);
   }
 }
 return bake(g);
}
export function spin(g,dt){
 const blade=g.getObjectByName('blade'),prop=g.getObjectByName('prop');
 if(blade)blade.rotation.y+=dt*18;
 if(prop)prop.rotation.x+=dt*22;
}
