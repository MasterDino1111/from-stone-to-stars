import {ships} from './vehicles180.js';
import {airframe as frame,aircraft,road} from './airfield162.js';
import * as T from 'three';
import {freeStats,freeModel,freeUI} from './free37.js';
import {ITEMS} from './data.js';

// x = forward, z = right. Each layer is a 9 by 7 section through the vehicle.
const parts=[
 ['·','Leer'],['▦','leichtbau','#44c2b2',3],['◉','reifen','#23313e',4],
 ['⚙','motor','#ff9852',8],['▤','akkupack','#74b65d',6],['◈','scheibe','#91daff',2],
 ['■','platte','#91a4b9',7],['═','achse','#b9ccdd',4],['✦','ledmodul','#fff4ae',1],
 ['▰','polster','#d67855',2]
];
const center=31;
export const supported=[...ships,...aircraft,...road,'velo','moto','laster','jet','raumgleiter','taucherboot','panzer','rover','flieger','bootshaus','helikopter','schiene'];

function component(type,i){
 if(type==='schiene'&&i===2)return 'zahnrad';type=frame(type);
 if(i===2&&type==='flieger')return 'rotorblatt';
 if(i===2&&type==='bootshaus')return 'balken';
 return parts[i][1];
}
export const initialPlan=(type='rover')=>{
 type=frame(type);
 const a=Array(252).fill('0');
 for(let i=-2;i<=2;i++)a[center+i]='1';
 for(const i of [-2,2]){
   for(const z of [-9,9]){a[center+i+z]='7';a[center+i+2*z]='2';}
 }
 if(type!=='rover'){
   for(const z of [-1,1])for(let x=-2;x<=2;x++)a[center+z*9+x]='2';
   if(type==='flieger')for(const z of [-1,1])for(let i=2;i<=3;i++)a[center+z*i*9]='2';
   a[center+3]='1';a[center-3]='1';
 }
 a[center-1]='3';a[center+1]='4';return a.join('');
};
export function inspectPlan(code,type='rover'){
 const rail=type==='schiene';type=frame(type);
 if(typeof code==='string'&&code.startsWith('V37'))return freeStats(code,type);
 if(typeof code!=='string'||code.length!==252||/[^0-9]/.test(code)||code[center]!=='1')return null;
 const seen=new Set([center]),bill={},wheels=new Set();
 let mass=0,count=0,mx=0,my=0,mz=0;
 for(const i of seen){
   for(const j of [i-63,i+63,i%9?i-1:-1,i%9<8?i+1:-1,i%63>=9?i-9:-1,i%63<54?i+9:-1])
     if(code[j]&&code[j]!=='0')seen.add(j);
 }
 for(let i=0;i<code.length;i++){
   const k=+code[i];if(!k)continue;
   const item=component(rail?'schiene':type,k),kg=parts[k][3];mass+=kg;count++;mx+=kg*(i%9-4);mz+=kg*(Math.floor(i%63/9)-3);my+=kg*Math.floor(i/63);bill[item]=(bill[item]||0)+1;
   if(k===2&&i<63)wheels.add(Math.sign(Math.floor(i/9)-3));
 }
 const error=count!==seen.size?'Alle Teile mit dem Rahmen verbinden.':!bill.motor||!bill.akkupack?'Motor und Akku fehlen oder sind unvollständig.':
 type!=='rover'?(!wheels.has(1)||!wheels.has(-1)?'Links und rechts Tragflächen oder Schwimmer anbringen.':(bill[component(type,2)]||0)*(type==='flieger'?9:12)<mass?'Zu schwer. Mehr Tragflächen oder Schwimmer nötig.':''):
 !wheels.has(1)||!wheels.has(-1)||bill.reifen<3||!bill.achse?'Mindestens drei Räder, auf beiden Seiten am Boden, und eine Achse nötig.':'';
 const balance=Math.max(.45,1-(Math.abs(mz)+.4*Math.abs(mx)+.6*my)/mass*.21);
 return {bill,error,mass,balance,center:[mx/mass,my/mass,mz/mass],speed:1+balance*Math.min(2.8,95*(bill.motor||0)/(mass+20))};
}
export function mergeFrame(base,current,edited){
 if(![base,current,edited].every(c=>typeof c==='string'&&/^[0-9]{252}$/.test(c)))return null;
 const out=[...current];
 for(let i=0;i<252;i++){
   if(base[i]===edited[i])continue;
   if(base[i]!==current[i]&&current[i]!==edited[i])return null;
   out[i]=edited[i];
 }
 return out.join('');
}
export function fitPlan(state,b,code,base){
 const oldCode=state.journey.designs?.[b?.id];
 if(typeof code==='string'&&code.startsWith('V37')){
   if((oldCode??null)!==base)return false;
 }else if(base!==undefined){
   code=mergeFrame(base,state.journey.designs?.[b?.id]||initialPlan(b?.type),code);
   if(!code)return false;
 }
 const draft=inspectPlan(code,b?.type);
 if(!supported.includes(b?.type)||!draft||draft.error)return false;
 const cars=state.journey.designs??={},old=inspectPlan(cars[b.id],b.type)?.bill||{};
 const delta=Object.entries(draft.bill).map(([k,n])=>[k,Math.max(0,n-(old[k]||0))]);
 if(!state.creative&&delta.some(([k,n])=>(state.inv[k]||0)<n))return false;
 if(!state.creative)for(const [k,n] of delta)state.inv[k]-=n;
 cars[b.id]=code;return true;
}
const cube=new T.BoxGeometry(.34,.32,.34),tyre=new T.CylinderGeometry(.255,.255,.22,16).rotateX(Math.PI/2);
const mats=parts.map((p,i)=>i&&new T.MeshStandardMaterial({color:p[2],emissive:i===8?'#ffe892':'#000000',metalness:.3,roughness:.55}));
export function customCar(code,type='rover'){
 const stats=inspectPlan(code,type);if(!stats||stats.error)return null;
 const rotor=type==='helikopter'||type==='rettung162';type=frame(type);
 if(stats.data)return decorate(freeModel(stats),rotor);
 const g=new T.Group();g.userData.factor=stats.speed;
 for(let i=0;i<252;i++){
   const k=+code[i];if(!k)continue;
   const wheel=k===2&&type==='rover';
   const o=new T.Mesh(wheel?tyre:cube,mats[k===2&&!wheel?type==='flieger'?5:9:k]);
   if(k===2&&type==='flieger')o.scale.y=.28;
   o.position.set((i%9-4)*.34,.26+Math.floor(i/63)*.32,(Math.floor(i/9)%7-3)*.34);
   if(wheel){
     o.name='wheel';
     const hub=new T.Mesh(cube,mats[7]);hub.scale.set(.98,.18,.74);o.add(hub);
   }
   o.castShadow=true;g.add(o);
 }
 return decorate(g,rotor);
}
function decorate(g,rotor){
 if(rotor){
   const box=new T.Box3().setFromObject(g);
   const mast=new T.Mesh(cube,mats[7]);mast.position.y=box.max.y+.16;mast.scale.set(.3,1,.3);g.add(mast);
   const blade=new T.Group();blade.name='blade';blade.position.y=box.max.y+.34;g.add(blade);
   for(let i=0;i<2;i++){const a=new T.Mesh(cube,mats[6]);a.scale.set(12,.11,.36);a.rotation.y=i*1.57;blade.add(a);}
 }
 return g;
}
export function garage(b,state,act){
 if(state.journey.designs?.[b.id]?.startsWith('V37'))return freeUI(b,state,act);
 const el=document.createElement('dialog');el.id='garage';
 el.style.cssText='background:#112333;color:white;border:1px solid #427277;border-radius:20px;width:min(480px,88vw);max-height:85dvh;overflow:auto';
 let layer=0,chosen=1;
 const old=state.journey.designs?.[b.id],base=inspectPlan(old,b.type)?.bill||{},cells=[...(old||initialPlan(b.type))];
 document.body.append(el);
 function draw(){
   const {bill,mass,error,speed,balance,center:gravity}=inspectPlan(cells.join(''),b.type);
   const cost=Object.entries(bill).filter(([k,n])=>n>(base[k]||0)).map(([k,n])=>{
     const qty=n-(base[k]||0);
     return '<span style="color:'+((state.inv[k]||0)>=qty||state.creative?'#92efcd':'#ff9784')+'">'+qty+' '+ITEMS[k].name+'</span>';
   });
   const btn=(t,k,n,on)=>'<button style="padding:6px;margin:1px;'+(on?'background:#5fe2bb;color:#132939':'')+'" data-'+k+'="'+n+'">'+t+'</button>';
   el.innerHTML='<button id="flex37">Freier 3D-Entwurf</button><h2>Fahrzeugbau · '+mass+' kg</h2><p>Schwerpunkt X/Y/Z · '+gravity.map(n=>n.toFixed(1)).join(' / ')+' Raster · Stabilität '+Math.round(balance*100)+' %. Verteile schwere Teile tief und mittig.</p><p>Die Front zeigt nach rechts. Die Mitte trägt den Fahrersitz. Entfernte Teile gehen verloren. Im Team werden Änderungen an verschiedenen Zellen zusammengeführt.</p>'+
   parts.map(([icon,key],i)=>btn(icon+' '+(i?(i===2&&b.type==='schiene'?'Rad · Zahnrad':i===2&&frame(b.type)!=='rover'?(frame(b.type)==='flieger'?'Flügel · Rotorblatt':'Schwimmer · Balken'):ITEMS[key].name):key),'part',i,chosen===i)).join('')+'<p>'+
   ['Boden','Aufbau','Kabine','Dach'].map((t,i)=>btn(t,'layer',i,layer===i)).join('')+'</p><div style="display:grid;grid-template-columns:repeat(9,1fr)">'+
   cells.slice(layer*63,layer*63+63).map((k,i)=>'<button data-cell="'+i+'" style="padding:4px;margin:1px;background:'+(parts[k][2]||'#213a4c')+';color:white;text-shadow:0 1px 3px black">'+(k==='0'&&layer&&cells[(layer-1)*63+i]!=='0'?'⬚':parts[k][0])+'</button>').join('')+'</div><p>'+ (error||'Antriebsfaktor × '+speed.toFixed(2))+'</p><p>'+(state.creative?'Kreativmodus':cost.join(' · ')||'Keine neuen Teile')+'</p><button id="fit" '+(error?'disabled':'')+'>Montieren</button> <button id="cancelFit">Zurück</button>';
 }
 el.onclick=e=>{
   if(e.target.id==='flex37'){el.close();el.remove();return freeUI(b,state,act);}
   const d=e.target.dataset;
   if(d.part!=null)chosen=+d.part;
   if(d.layer!=null)layer=+d.layer;
   if(d.cell!=null&&layer*63+Number(d.cell)!==center)cells[layer*63+Number(d.cell)]=String(chosen);
   if(e.target.id==='fit')act({a:'design',id:b.id,base:old||initialPlan(b.type),code:cells.join('')});
   if(['fit','cancelFit'].includes(e.target.id)){el.close();el.remove();return;}
   draw();
 };
 el.onclose=()=>el.remove();draw();el.showModal();
}
